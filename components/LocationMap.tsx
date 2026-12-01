import { googleMapsEmbedUrl } from "@/lib/contact";

export default function LocationMap() {
  return (
    <div className="location-map">
      <iframe
        src={googleMapsEmbedUrl}
        title="Locația TD Creative Joinery pe Google Maps"
        width="600"
        height="450"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
