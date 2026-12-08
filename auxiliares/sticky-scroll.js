// Keep horizontal navigation available without scrolling to the last product.
const tableViewport=document.querySelector('#tableViewport'),stickyScrollbar=document.querySelector('#stickyScrollbar'),scrollTrack=document.querySelector('#scrollTrack');
function syncScrollbarSize(){const rect=tableViewport.getBoundingClientRect(),left=Math.max(0,rect.left),right=Math.min(window.innerWidth,rect.right);const visible=items.length>0&&tableViewport.scrollWidth>tableViewport.clientWidth+1&&rect.top<window.innerHeight-28&&rect.bottom>28;stickyScrollbar.hidden=!visible;if(!visible)return;stickyScrollbar.style.left=left+'px';stickyScrollbar.style.width=Math.max(0,right-left)+'px';scrollTrack.style.width=tableViewport.scrollWidth+'px';stickyScrollbar.scrollLeft=tableViewport.scrollLeft}
tableViewport.addEventListener('scroll',()=>{if(stickyScrollbar.scrollLeft!==tableViewport.scrollLeft)stickyScrollbar.scrollLeft=tableViewport.scrollLeft},{passive:true});
stickyScrollbar.addEventListener('scroll',()=>{if(tableViewport.scrollLeft!==stickyScrollbar.scrollLeft)tableViewport.scrollLeft=stickyScrollbar.scrollLeft},{passive:true});
window.addEventListener('scroll',syncScrollbarSize,{passive:true});window.addEventListener('resize',syncScrollbarSize,{passive:true});
new ResizeObserver(syncScrollbarSize).observe(tableViewport);
new MutationObserver(syncScrollbarSize).observe($('rows'),{childList:true});
syncScrollbarSize();
