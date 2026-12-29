import java.util.*;

public class Checkout {
    public record Line(String sku, int qty, long pricePaise) {}

    private static final int BULK_QTY = 10;
    private static final long COUPON_PAISE = 5000;

    /** Returns the cart total in paise. Follow the pricing rules in the task. */
    public static long total(List<Line> cart, String coupon) {
        Map<String, Long> qtyBySku = new HashMap<>();
        Map<String, Long> priceBySku = new HashMap<>();
        for (Line line : cart) {
            if (line.qty() <= 0) throw new IllegalArgumentException("Quantity must be positive: " + line.sku());
            qtyBySku.merge(line.sku(), (long) line.qty(), Long::sum);
            priceBySku.putIfAbsent(line.sku(), line.pricePaise());
        }

        long sum = 0;
        for (var entry : qtyBySku.entrySet()) {
            sum += priceOf(entry.getValue(), priceBySku.get(entry.getKey()));
        }
        return Math.max(0, sum - discount(coupon));
    }

    private static long priceOf(long qty, long pricePaise) {
        long price = Math.multiplyExact(qty, pricePaise);
        return qty >= BULK_QTY ? price - price / 10 : price;
    }

    private static long discount(String coupon) {
        return coupon != null && coupon.trim().equalsIgnoreCase("SAVE50") ? COUPON_PAISE : 0;
    }
}
