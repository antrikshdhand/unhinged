import React from "react";
const queue = [];
export function pushToast(msg, kind="info"){ queue.push({id:crypto.randomUUID(), msg, kind}); if (queue.length>4) queue.shift(); rerender(); }
let setItems;
function rerender(){ setItems && setItems([...queue]); }
export default function Toast(){
  const [items,_set] = React.useState([]); setItems=_set;
  return (
    <div className="toast-stack">
      {items.map(t=>(
        <div key={t.id} className={"toast fade-in " + (t.kind==="error"?"toast--error": t.kind==="ok"?"toast--ok":"toast--info")}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
