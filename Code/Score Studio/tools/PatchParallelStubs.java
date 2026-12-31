import javassist.ClassPool;
import javassist.CtClass;
import javassist.CtNewMethod;
import javassist.expr.ExprEditor;
import javassist.expr.MethodCall;

/** Local Audiveris 5.11.0 workaround for parallel page recognition; vendor jars stay untouched.
 *
 * When one page finishes, Audiveris saves book.xml, marshalling every page stub.
 * SheetStub.beforeMarshal prunes the live parameters (and may set the field to
 * null) until afterMarshal restores them from parametersMirror. Pages still
 * being recognized on other threads then read null parameters and crash with
 * "this.parameters is null" / "getInputQualityParam() is null".
 * Each parameter getter now falls back to parametersMirror, the full copy that
 * afterMarshal restores, whenever the live value is momentarily missing.
 *
 * Book.reachBookStep's parallel mode submits every selected page at once to an
 * unbounded pool. It now uses a pool of STUDIO_PARALLEL_PAGES threads (default 2),
 * so memory stays bounded while each page still finishes RHYTHMS/PAGE in order.
 */
public class PatchParallelStubs {
    private static final String[][] GETTERS = {
        {"getBarlineHeightParam", "barlineSpecification"},
        {"getBeamSpecificationParam", "beamSpecification"},
        {"getBinarizationFilterParam", "binarizationFilter"},
        {"getInputQualityParam", "inputQuality"},
        {"getInterlineSpecificationParam", "interlineSpecification"},
        {"getMusicFamilyParam", "musicFamily"},
        {"getOcrLanguagesParam", "ocrLanguages"},
        {"getProcessingSwitches", "switches"},
        {"getTextFamilyParam", "textFamily"},
    };

    public static void main(String[] args) throws Exception {
        ClassPool pool = ClassPool.getDefault();
        pool.appendClassPath(args[0]);
        CtClass type = pool.get("org.audiveris.omr.sheet.SheetStub");
        for (String[] getter : GETTERS) {
            String field = getter[1];
            type.getDeclaredMethod(getter[0]).setBody(
                "{ org.audiveris.omr.sheet.Params.SheetParams live = parameters; " +
                "if (live != null && live." + field + " != null) return live." + field + "; " +
                "org.audiveris.omr.sheet.Params.SheetParams mirror = parametersMirror; " +
                "return mirror == null ? null : mirror." + field + "; }");
        }
        type.writeFile(args[1]);

        CtClass book = pool.get("org.audiveris.omr.sheet.Book");
        book.addMethod(CtNewMethod.make(
            "private static java.util.concurrent.ExecutorService studioPagePool() { " +
            "int pages = 2; String value = System.getenv(\"STUDIO_PARALLEL_PAGES\"); " +
            "if (value != null) { try { pages = Integer.parseInt(value.trim()); } catch (NumberFormatException e) { pages = 2; } } " +
            "if (pages < 1) pages = 1; " +
            "return new java.util.concurrent.ForkJoinPool(pages); }", book));
        final int[] replaced = {0};
        book.getDeclaredMethod("reachBookStep").instrument(new ExprEditor() {
            @Override
            public void edit(MethodCall call) throws javassist.CannotCompileException {
                if (call.getMethodName().equals("getCachedLowExecutor")) {
                    call.replace("{ $_ = studioPagePool(); }");
                    replaced[0]++;
                }
            }
        });
        if (replaced[0] != 1) throw new IllegalStateException("Expected one page-pool call, found " + replaced[0]);
        book.writeFile(args[1]);
        System.out.println("Wrote parallel-safe sheet parameter getters and bounded page pool to " + args[1]);
    }
}
