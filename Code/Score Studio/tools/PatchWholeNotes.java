import javassist.ClassPool;
import javassist.CtClass;
import javassist.CtMethod;
import javassist.CtNewMethod;

/** Audiveris 5.11.0: search near a ledger line for stemless whole-note heads.
 * Restrict the extra search to closed-position WHOLE_NOTE templates; changing
 * the global vertical tolerance also moves stemmed heads and loses their dots.
 * The original template scoring and competitor checks remain in force.
 */
public class PatchWholeNotes {
    public static void main(String[] args) throws Exception {
        ClassPool pool = ClassPool.getDefault();
        pool.appendClassPath(args[0]);
        CtClass type = pool.get("org.audiveris.omr.sheet.note.NoteHeadsBuilder$Scanner");
        CtMethod eval = type.getDeclaredMethod("eval");
        // Javassist 3.28 cannot copy unnamed MethodParameters entries (index 0).
        for (Object method : type.getClassFile().getMethods())
            ((javassist.bytecode.MethodInfo)method).removeAttribute("MethodParameters");
        type.addMethod(CtNewMethod.copy(eval, "evalOriginal", type, null));
        eval.setBody("{ org.audiveris.omr.image.PixelDistance best = evalOriginal($$); " +
            // Only refine plausible but imperfect matches. Searching every
            // background pixel multiplies work on dense/high-resolution pages.
            "if ($1 == org.audiveris.omr.glyph.Shape.WHOLE_NOTE && !isOpen && best != null && best.d > 0.2 && best.d < 0.75) { " +
            "int tolerance = Math.max(1, (int)Math.round(interline * 0.2)); " +
            "for (int dy = -tolerance; dy <= tolerance; dy++) { if (dy == 0) continue; " +
            "org.audiveris.omr.image.PixelDistance candidate = evalOriginal($1,$2,$3+dy,$4); " +
            "if (candidate != null && (best == null || candidate.d < best.d)) best = candidate; " +
            "} } return best; }");
        type.writeFile(args[1]);
        System.out.println("Built whole-note-only alignment search.");
    }
}
