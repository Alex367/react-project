/**
 * Saves text produced in the browser as a file. The link has to be in the document
 * for Firefox to follow it, and the object URL is released right after the click.
 */
export function downloadTextFile(text: string, fileName: string, mimeType: string) {
    const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
