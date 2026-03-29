import React, { useRef, useEffect } from "react";

export default function QRCanvas({ value, size = 180 }) {
  const ref = useRef();
  
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const cell = size / 21;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#1A1916";
    let h = 0;
    for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
    for (let r = 0; r < 21; r++) for (let c = 0; c < 21; c++) {
      const inF = (r < 7 && c < 7) || (r < 7 && c > 13) || (r > 13 && c < 7);
      const fb  = (r === 0||r === 6||c === 0||c === 6) && r < 7 && c < 7;
      const fb2 = (r === 0||r === 6||c === 14||c === 20) && r < 7 && c > 13;
      const fb3 = (r === 14||r === 20||c === 0||c === 6) && r > 13 && c < 7;
      const fi  = (r>=2&&r<=4&&c>=2&&c<=4)||(r>=2&&r<=4&&c>=16&&c<=18)||(r>=16&&r<=18&&c>=2&&c<=4);
      let fill = false;
      if (fb||fb2||fb3) fill=true; else if (fi) fill=true;
      else if (!inF) fill=!!((h^(r*31+c*17+r*c))&1);
      if (fill) ctx.fillRect(c*cell, r*cell, cell, cell);
    }
  }, [value, size]);
  
  return <canvas ref={ref} width={size} height={size} style={{ borderRadius: 6 }} />;
}