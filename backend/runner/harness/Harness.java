import java.io.*;
import java.lang.reflect.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.*;
import java.util.*;
import java.util.concurrent.*;

/**
 * Trusted test harness. Loads the candidate's class from a separate, unprivileged
 * code source and reports one line per test, prefixed with a one-time nonce so
 * that anything the candidate prints cannot be mistaken for a result.
 */
public class Harness {
    interface Check { void run() throws Throwable; }
    record Test(String id, String group, long budgetMs, Check check) {}

    static Method total, charge;
    static Constructor<?> line;

    static Object l(String sku, int qty, long price) throws Exception {
        return line.newInstance(new String(sku), qty, price); // never interned
    }
    static List<Object> cart(Object... lines) { return new ArrayList<>(List.of(lines)); }
    static long total(List<Object> cart, String coupon) throws Throwable {
        try { return (long) total.invoke(null, cart, coupon); }
        catch (InvocationTargetException e) { throw e.getCause(); }
    }
    static long charge(String id, List<Object> cart, String coupon) throws Throwable {
        if (charge == null) throw new AssertionError("charge(String, List<Line>, String) not found");
        try { return (long) charge.invoke(null, id, cart, coupon); }
        catch (InvocationTargetException e) { throw e.getCause(); }
    }
    static void eq(long want, long got) {
        if (want != got) throw new AssertionError("expected " + want + ", got " + got);
    }
    static void rejects(Check c) throws Throwable {
        try { c.run(); } catch (IllegalArgumentException e) { return; }
        throw new AssertionError("expected IllegalArgumentException");
    }
    static List<Object> distinct(int n) throws Exception {
        List<Object> c = new ArrayList<>(n);
        for (int i = 0; i < n; i++) c.add(l("SKU-" + i, 1, 100));
        return c;
    }

    static List<Test> tests() {
        List<Test> t = new ArrayList<>();
        // public: the candidate sees these names and messages
        t.add(new Test("no_coupon", "public", 1000, () -> eq(50000, total(cart(l("RICE", 2, 25000)), null))));
        t.add(new Test("merge_lines", "public", 1000, () -> eq(9000, total(cart(l("SOAP", 5, 1000), l("SOAP", 5, 1000)), "NONE"))));
        t.add(new Test("coupon", "public", 1000, () -> eq(15000, total(cart(l("OIL", 1, 20000)), "SAVE50"))));
        t.add(new Test("unknown_coupon", "public", 1000, () -> eq(20000, total(cart(l("OIL", 1, 20000)), "FREE"))));
        // hidden: functional correctness
        t.add(new Test("bulk_at_ten", "correctness", 1000, () -> eq(9000, total(cart(l("DAL", 10, 1000)), "NONE"))));
        t.add(new Test("no_bulk_at_nine", "correctness", 1000, () -> eq(9000, total(cart(l("DAL", 9, 1000)), "NONE"))));
        t.add(new Test("mixed_cart", "correctness", 1000, () -> eq(33000, total(cart(l("DAL", 20, 1000), l("OIL", 1, 20000)), "SAVE50"))));
        t.add(new Test("coupon_floor", "correctness", 1000, () -> eq(0, total(cart(l("PEN", 1, 1000)), "SAVE50"))));
        t.add(new Test("order_free", "correctness", 1000, () -> eq(
            6100, total(cart(l("A", 6, 500), l("B", 1, 700), l("A", 6, 500)), "NONE"))));
        // hidden: edge cases
        t.add(new Test("empty_cart", "edge", 1000, () -> eq(0, total(cart(), null))));
        t.add(new Test("bad_quantity", "edge", 1000, () -> rejects(() -> total(cart(l("DAL", 0, 1000)), "NONE"))));
        t.add(new Test("large_order", "edge", 1000, () -> eq(9_000_000_000L, total(cart(l("TV", 1000, 10_000_000L)), "NONE"))));
        t.add(new Test("messy_coupon", "edge", 1000, () -> eq(15000, total(cart(l("OIL", 1, 20000)), " save50 "))));
        // hidden: change request
        t.add(new Test("retry_same_total", "mutation", 1000, () -> {
            eq(20000, charge("r1", cart(l("OIL", 1, 20000)), null));
            eq(20000, charge(new String("r1"), cart(l("OIL", 3, 20000)), null));
        }));
        t.add(new Test("separate_requests", "mutation", 1000, () -> {
            eq(20000, charge("s1", cart(l("OIL", 1, 20000)), null));
            eq(40000, charge("s2", cart(l("OIL", 2, 20000)), null));
        }));
        t.add(new Test("missing_request_id", "mutation", 1000, () -> rejects(() -> charge(null, cart(l("OIL", 1, 1)), null))));
        t.add(new Test("failed_not_remembered", "mutation", 1000, () -> {
            rejects(() -> charge("f1", cart(l("OIL", 0, 20000)), null));
            eq(20000, charge("f1", cart(l("OIL", 1, 20000)), null));
        }));
        // hidden: performance, last because a slow thread cannot be killed
        t.add(new Test("cart_2k", "performance", 700, () -> eq(200_000, total(distinct(2_000), "NONE"))));
        t.add(new Test("cart_60k", "performance", 900, () -> eq(6_000_000, total(distinct(60_000), "NONE"))));
        return t;
    }

    static String clean(String s) {
        if (s == null) return "";
        s = s.replaceAll("[\\t\\r\\n]+", " ");
        return s.length() > 160 ? s.substring(0, 160) : s;
    }

    public static void main(String[] args) throws Exception {
        String nonce = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8)).readLine();
        PrintStream out = System.out;
        System.setOut(new PrintStream(OutputStream.nullOutputStream()));
        System.setErr(new PrintStream(OutputStream.nullOutputStream()));
        Set<String> groups = new HashSet<>(Arrays.asList(args[1].split(",")));

        ClassLoader loader = AccessController.doPrivileged((PrivilegedExceptionAction<ClassLoader>) () ->
            new java.net.URLClassLoader(new java.net.URL[]{Path.of(args[0]).toUri().toURL()}, Harness.class.getClassLoader()));
        ExecutorService pool = Executors.newCachedThreadPool(r -> { Thread t = new Thread(r); t.setDaemon(true); return t; });
        try {
            Class<?> c = Class.forName("Checkout", false, loader);
            Class<?> lc = Class.forName("Checkout$Line", false, loader);
            line = lc.getConstructor(String.class, int.class, long.class);
            total = c.getMethod("total", List.class, String.class);
            try { charge = c.getMethod("charge", String.class, List.class, String.class); } catch (NoSuchMethodException e) { }
        } catch (Throwable e) {
            out.println(nonce + "\tFATAL\tKeep the class Checkout, the record Line and the total method signature.");
            out.flush();
            Runtime.getRuntime().halt(0);
        }
        // Warm the JIT a little so the first timed test is not charged for class loading.
        try { pool.submit(() -> { try { total(cart(l("W", 1, 1)), "W"); } catch (Throwable e) { } }).get(1, TimeUnit.SECONDS); } catch (Exception e) { }

        for (Test t : tests()) {
            if (!groups.contains(t.group())) continue;
            long start = System.nanoTime();
            String status = "pass", message = "";
            Future<?> f = pool.submit(() -> { try { t.check().run(); } catch (Throwable e) { throw new ExecutionException(e); } return null; });
            try { f.get(t.budgetMs(), TimeUnit.MILLISECONDS); }
            catch (TimeoutException e) { status = "timeout"; message = "over the " + t.budgetMs() + " ms budget"; f.cancel(true); }
            catch (ExecutionException e) {
                Throwable cause = e;
                while (cause instanceof ExecutionException && cause.getCause() != null) cause = cause.getCause();
                status = cause instanceof AssertionError ? "fail" : "error";
                message = cause instanceof AssertionError ? cause.getMessage() : cause.getClass().getSimpleName();
            }
            out.println(String.join("\t", nonce, t.id(), t.group(), status, Long.toString((System.nanoTime() - start) / 1_000_000), clean(message)));
            out.flush();
        }
        Runtime.getRuntime().halt(0);
    }
}
