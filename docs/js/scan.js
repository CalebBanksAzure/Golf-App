// Opens the camera and waits for a Golf Guide QR code
let stream=null;
export function stopCamera(){stream?.getTracks().forEach(t=>t.stop());stream=null;}
export async function scan(video,found){
  stopCamera();
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
  if(!video.isConnected){s.getTracks().forEach(t=>t.stop());return;}
  stream=s;video.srcObject=s;await video.play();
  const canvas=document.createElement('canvas'), g=canvas.getContext('2d',{willReadFrequently:true});
  (function look(){
    if(stream!==s)return;
    if(!video.isConnected)return stopCamera();
    if(video.videoWidth){
      canvas.width=video.videoWidth;canvas.height=video.videoHeight;g.drawImage(video,0,0);
      const hit=window.jsQR(g.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
      const code=hit?.data.match(/^golfguide:([0-9a-f]{24})$/)?.[1];
      if(code){stopCamera();return found(code);}
    }
    setTimeout(look,200);
  })();
}
