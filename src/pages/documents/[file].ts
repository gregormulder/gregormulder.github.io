import { readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { visibleDocuments } from '../../lib/documents';

export async function getStaticPaths() {
  return (await visibleDocuments()).map(document => ({
    params: {file: document.file},
    props: {path: document.path, contentType: document.contentType},
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const bytes = await readFile(props.path);
  return new Response(new Uint8Array(bytes), {headers: {'Content-Type': props.contentType}});
};
