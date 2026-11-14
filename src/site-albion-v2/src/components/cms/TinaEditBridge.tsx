"use client";

import { useEffect, useState } from "react";
import { useTina } from "tinacms/dist/react";

// Dev-only (npm run cms): registers the page's Tina form so the side panel of /admin can edit it next to the live preview.
const API = "http://localhost:4001/graphql";

const queryFor = (collection: string) => `query ${collection}($relativePath: String!) {
  ${collection}(relativePath: $relativePath) {
    ... on Document { _sys { filename basename hasReferences breadcrumbs path relativePath extension } id }
    __typename url url_pair lang page_type title description publish body
  }
}`;

type Doc = { query: string; variables: { relativePath: string }; data: object };

function Form({ doc }: { doc: Doc }) {
  useTina(doc);
  return null;
}

export default function TinaEditBridge({ file }: { file: string }) {
  const [doc, setDoc] = useState<Doc | null>(null);
  useEffect(() => {
    if (window.parent === window) return;
    const [lang, ...rest] = file.split("/");
    const query = queryFor(`page_${lang}`);
    const variables = { relativePath: rest.join("/") };
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) })
      .then((r) => r.json())
      .then((r) => r.data && setDoc({ query, variables, data: r.data }))
      .catch(() => {});
  }, [file]);
  return doc ? <Form key={file} doc={doc} /> : null;
}
