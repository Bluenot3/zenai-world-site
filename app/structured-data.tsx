type StructuredDataValue = Record<string, unknown> | Array<Record<string, unknown>>;

export function StructuredData({
  data,
  id,
}: {
  data: StructuredDataValue;
  id?: string;
}) {
  return (
    <script
      id={id}
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
