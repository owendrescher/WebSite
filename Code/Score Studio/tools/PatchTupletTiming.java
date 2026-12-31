import javassist.ClassPool;
import javassist.CtClass;
import javassist.expr.ExprEditor;
import javassist.expr.MethodCall;

/** Skip end-of-voice inference when recognition has not assigned its times.
 * A null endpoint otherwise aborts the entire measure, losing recognized notes.
 * No durations or timestamps are invented by this guard.
 */
public class PatchTupletTiming {
    public static void main(String[] args) throws Exception {
        ClassPool pool = ClassPool.getDefault();
        pool.appendClassPath(args[0]);
        CtClass type = pool.get("org.audiveris.omr.sheet.rhythm.MeasureRhythm");
        type.getDeclaredMethod("inspectVoicesEnd").instrument(new ExprEditor() {
            public void edit(MethodCall call) throws javassist.CannotCompileException {
                if (!call.getMethodName().equals("getVoicesWithImplicit")) return;
                call.replace("{ java.util.Set safe = new java.util.LinkedHashSet($proceed($$)); " +
                    "java.util.Iterator it = safe.iterator(); while(it.hasNext()) { " +
                    "org.audiveris.omr.sheet.rhythm.Voice v = (org.audiveris.omr.sheet.rhythm.Voice)it.next(); " +
                    "org.audiveris.omr.sig.inter.AbstractChordInter last = v.getLastChordWithTuplet(); " +
                    "if (last != null) { org.audiveris.omr.sig.inter.AbstractChordInter next = v.getChordAfter(last); " +
                    "if (next != null && (next.getTimeOffset() == null || v.getLastChord().getEndTime() == null)) it.remove(); " +
                    "} } $_ = safe; }");
            }
        });
        type.writeFile(args[1]);
        System.out.println("Built incomplete-tuplet timing guard.");
    }
}
