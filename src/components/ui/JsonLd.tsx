/** נתונים מובנים (JSON-LD) ב-<script>, בלי לאפשר יציאה מהתגית אם שדה כלשהו מכיל "</script>" */
export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
