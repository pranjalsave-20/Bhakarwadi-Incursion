import java.util.*;

public class Checkout {
    public record Line(String sku, int qty, long pricePaise) {}

    static Map<String, Long> done = new HashMap<>();

    public static long charge(String requestId, List<Line> cart, String coupon) {
        long t = total(cart, coupon);
        done.put(requestId, t);
        return t;
    }

    /** Returns the cart total in paise. Follow the pricing rules in the task. */
    public static long total(List<Line> cart, String coupon) {
        List<Line> merged = new ArrayList<>();
        for (Line line : cart) {
            boolean found = false;
            for (int i = 0; i < merged.size(); i++) {
                Line m = merged.get(i);
                if (m.sku() == line.sku()) {
                    merged.set(i, new Line(m.sku(), m.qty() + line.qty(), m.pricePaise()));
                    found = true;
                }
            }
            if (!found) merged.add(line);
        }

        int sum = 0;
        for (Line line : merged) {
            int price = (int) (line.qty() * line.pricePaise());
            if (line.qty() > 10) price -= price / 10;
            sum += price;
        }

        // fix: coupon was null
        if (coupon != null && coupon.equals("SAVE50")) sum -= 5000;
        return sum;
    }
}
