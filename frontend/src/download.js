export default function downloadFile(url){
    const link = document.createElement('a');
    link.href = url;
    link.download = ''; // tells the browser this should be a download
    document.body.appendChild(link);
    link.click();
    link.remove();
}