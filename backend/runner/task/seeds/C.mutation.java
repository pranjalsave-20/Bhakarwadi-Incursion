import java.util.*;

public class Checkout {
    public record Line(String sku, int qty, long pricePaise) {}

    static Map<String, Long> seen = new HashMap<>();

    public static long charge(String requestId, List<Line> cart, String coupon) {
        if (seen.containsKey(requestId)) return seen.get(requestId);
        long t = total(cart, coupon);
        seen.put(requestId, t);
        return t;
    }

    /** Returns the cart total in paise. Follow the pricing rules in the task. */
    public static long total(List<Line> cart, String coupon) {
        List<Line> merged = new ArrayList<>();
        for (Line line : cart) {
            if (line.qty() <= 0) throw new IllegalArgumentException("bad quantity");
            boolean found = false;
            for (int i = 0; i < merged.size(); i++) {
                Line m = merged.get(i);
                if (m.sku().equals(line.sku())) {
                    merged.set(i, new Line(m.sku(), m.qty() + line.qty(), m.pricePaise()));
                    found = true;
                }
            }
            if (!found) merged.add(line);
        }

        long sum = 0;
        for (Line line : merged) {
            long price = line.qty() * line.pricePaise();
            if (line.qty() >= 10) price -= price / 10;
            sum += price;
        }

        if ("SAVE50".equals(coupon)) sum -= 5000;
        return Math.max(sum, 0);
    }
}
