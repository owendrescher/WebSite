import java.awt.geom.*;
import java.lang.reflect.*;
import java.util.*;
import org.audiveris.omr.sheet.stem.*;
import org.audiveris.omr.glyph.Glyph;
import org.audiveris.omr.sig.inter.Inter;

/** Exercise the actual engine comparator, including the mixed-item cycle. */
public class StemOrderingTest {
    static class Segment extends StemItem {
        Segment(double y) { super(new Line2D.Double(0,y,0,y+20),null,0); }
    }
    static class Link extends StemHalfLinker {
        final double y;
        Link(double y) { this.y=y; }
        public Point2D getReferencePoint(){return new Point2D.Double(0,y);}
        public Area getLookupArea(){return new Area();}
        public Line2D getTheoreticalLine(){return new Line2D.Double(0,y,0,y);}
        public Collection<StemHalfLinker> getHalfLinkers(){return List.of(this);}
        public String getId(){return "test";}
        public Inter getSource(){return null;}
        public Glyph getStump(){return null;}
        public boolean isClosed(){return false;}
        public boolean isLinked(){return false;}
        public void setClosed(boolean v){}
        public void setLinked(boolean v){}
    }
    static StemItem linker(double reference,double start) throws Exception {
        StemItem item=new StemItem.HalfLinkerItem(new Link(reference),0);
        Field line=StemItem.class.getDeclaredField("line");line.setAccessible(true);
        line.set(item,new Line2D.Double(0,start,0,start+20));return item;
    }
    public static void main(String[] args) throws Exception {
        // Allocate only the comparator's owner; no recognition/image state is used.
        Field uf=sun.misc.Unsafe.class.getDeclaredField("theUnsafe");uf.setAccessible(true);
        Object builder=((sun.misc.Unsafe)uf.get(null)).allocateInstance(StemBuilder.class);
        Field direction=StemBuilder.class.getDeclaredField("yDir");direction.setAccessible(true);
        Method method=StemBuilder.class.getDeclaredMethod("lambda$sortItems$0",StemItem.class,StemItem.class);method.setAccessible(true);
        Comparator<StemItem> cmp=(a,b)->{try{return (Integer)method.invoke(builder,a,b);}catch(Exception e){throw new RuntimeException(e);}};
        List<StemItem> items=new ArrayList<>(List.of(linker(10,10),linker(20,0),new Segment(5)));
        Random random=new Random(731);
        for(int i=0;i<30;i++)items.add(i%2==0?linker(random.nextInt(30),random.nextInt(30)):new Segment(random.nextInt(30)));
        for(int dir:new int[]{1,-1}){
            direction.setInt(builder,dir);
            for(StemItem a:items)for(StemItem b:items)for(StemItem c:items){
                if(Integer.signum(cmp.compare(a,b))!=-Integer.signum(cmp.compare(b,a)))throw new AssertionError("Antisymmetry");
                if(cmp.compare(a,b)<=0&&cmp.compare(b,c)<=0&&cmp.compare(a,c)>0)throw new AssertionError("Nontransitive mixed stem ordering");
            }
            List<StemItem> sorted=new ArrayList<>();for(int i=0;i<100;i++)sorted.addAll(items);
            Collections.shuffle(sorted,random);
            Method sort=StemBuilder.class.getDeclaredMethod("sortItems",List.class);sort.setAccessible(true);sort.invoke(builder,sorted.subList(0,sorted.size()));
            if(sorted.size()!=items.size()*100)throw new AssertionError("Items lost");
            for(int i=1;i<sorted.size();i++)if(cmp.compare(sorted.get(i-1),sorted.get(i))>0)throw new AssertionError("Incorrect order");
        }
        System.out.println("PASS: actual stem comparator is transitive in both directions; 3300 mixed candidates retained.");
    }
}
