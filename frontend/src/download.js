export default async function downloadFile(url){
    /*
    const link = document.createElement('a');
    link.href = url;
    link.download = ''; // tells the browser this should be a download
    document.body.appendChild(objectUrl);
    link.click();
    link.remove();*/
    const download_frame = document.createElement('iframe');
    download_frame.style.display = 'none';
    download_frame.setAttribute('sandbox', 'allow-downloads');

    download_frame.onload = () => download_frame.remove();
    download_frame.src = url;

    document.body.appendChild(download_frame);

    setTimeout(() => download_frame.remove(), 60_000);
}