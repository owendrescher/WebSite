import javassist.ClassPool;
import javassist.CtClass;
import javassist.CtNewMethod;

/** Local Audiveris 5.11.0 workaround; original jars remain untouched.
 * getLength may request a profile not populated by retrieveLengths' early return.
 * Reuse only a computed, equally strict or stricter profile; never invent length.
 */
public class PatchStemBuilder {
    public static void main(String[] args) throws Exception {
        ClassPool pool = ClassPool.getDefault();
        pool.appendClassPath(args[0]);
        CtClass type = pool.get("org.audiveris.omr.sheet.stem.StemBuilder");
        type.getDeclaredMethod("getLength").setBody(
            "{ java.util.Map.Entry e = lengthMap.floorEntry(Integer.valueOf($1)); " +
            "return e == null ? 0 : ((Integer)e.getValue()).intValue(); }");
        // The vendor comparator uses reference points only when BOTH operands
        // are linkers, but line endpoints for mixed pairs. That allows cycles.
        // Give each item one position regardless of what it is compared with.
        type.addMethod(CtNewMethod.make(
            "private double stemSortPosition(org.audiveris.omr.sheet.stem.StemItem item) { " +
            "if (item instanceof org.audiveris.omr.sheet.stem.StemItem.HalfLinkerItem) " +
            "return ((org.audiveris.omr.sheet.stem.StemItem.HalfLinkerItem)item).linker.getReferencePoint().getY(); " +
            "return yDir > 0 ? item.line.getY1() : item.line.getY2(); }", type));
        type.getDeclaredMethod("lambda$sortItems$0").setBody(
            "{ return yDir * Double.compare(stemSortPosition($1), stemSortPosition($2)); }");
        type.writeFile(args[1]);
        System.out.println("Wrote missing-profile guard and consistent stem ordering to " + args[1]);
    }
}
