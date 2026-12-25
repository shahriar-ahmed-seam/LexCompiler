/** The clause and the code it governs, as two sheets of paper (light, so it sits outside src/product/dark). */
export function LoginSheets() {
  return (
    <div className="mt-10 max-w-xl">
      <figure className="mr-10 rounded-md bg-white px-7 py-6 shadow-lg">
        <blockquote className="font-legal text-lg leading-relaxed text-ink-900">
          All personal data and protected health information must be encrypted at rest with tenant-isolated keys and <mark>purged within 72 hours</mark> across all storage tiers.
        </blockquote>
        <figcaption className="mt-3 text-sm text-ink-600">Klinikum Spree data agreement, section 4.2</figcaption>
      </figure>
      <figure className="relative -mt-3 ml-10 rounded-md bg-white px-7 py-5 shadow-lg">
        <figcaption className="text-sm text-ink-600">schema/postgres_pii.sql</figcaption>
        <pre className="mt-2 overflow-x-auto font-mono text-sm leading-7 text-ink-800">
          <span className="block">diagnosis_code VARCHAR(64),</span>
          <mark className="block w-fit">retention_ttl_hours INT DEFAULT 720</mark>
        </pre>
        <p className="mt-3 text-sm font-semibold text-rose-700">The contract allows 72 hours. This code keeps the data for 720.</p>
      </figure>
    </div>
  );
}
