import type { Review } from "@/lib/reviews";
import styles from "./reviews.module.css";

type PublicReview = Pick<Review, "id" | "name" | "rating" | "message" | "created_at">;

export default function ReviewList({ reviews }: { reviews: PublicReview[] }) {
  return (
    <ul className={styles.list}>
      {reviews.map((review) => (
        <li key={review.id}>
          <p className={styles.stars} aria-label={`${review.rating} din 5 stele`}>{"★".repeat(review.rating)}<span aria-hidden="true">{"★".repeat(5 - review.rating)}</span></p>
          <blockquote>{review.message}</blockquote>
          <p className={styles.name}>{review.name}</p>
        </li>
      ))}
    </ul>
  );
}
