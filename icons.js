const paths = {
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
pen:'m15 5 4 4M3 21l5-1 13-13q1-1-1-3t-3-1L4 16l-1 5Zm1-5 4 4',
game:'M8 6h8q4 0 5 6l1 5q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.1m2.5-2h.1',
gear:'m9 5 .9-2.5h4.2L15 5l2 1 2.5-.4 2 3.5-1.7 2v2L21.5 15l-2 3.5L17 18l-2 1-.9 2.5H10L9 19l-2-1-2.5.5-2-3.5 1.7-2v-2L2.5 9l2-3.5L7 6z M15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0',
search:'M17 10.5a6.9 6.9 0 1 1-13.8 0 6.9 6.9 0 1 1 13.8 0ZM16 16l5 5',
plus:'M5 12h14M12 5v14',close:'M6 6l12 12M18 6 6 18',more:'M5 12h.1m6.9 0h.1m6.9 0h.1',
write:'M11 4H6Q3 4 3 7v11q0 3 3 3h11q3 0 3-3v-5M9 15l4-1 9-9-3-3-9 9-1 4ZM16 5l3 3',
left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',tick:'m4 12 5 5L20 6',undo:'M8 5 3 10l5 5M4 10h10q7 0 7 8',redo:'m16 5 5 5-5 5m4-5H10q-7 0-7 8',
erase:'M3 14 14 3q1-1 2 0l6 6-11 12H8l-5-5q-1-1 0-2M8 9l8 7m-6 5h11',
mark:'m14 3 7 7-9 9-3-3-4-4zM7 14l-4 4 3 3 4-4M3 21h18',
trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 5v5m4-5v5',
paper:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3',tiles:'M4 3h6v8H4zM14 3h6v8h-6zM4 15h6v6H4zM14 15h6v6h-6z',
word:'M5 3h14v18l-7-4-7 4zM9 9h6M12 6v6',
hand:'M7 13V6a1.7 1.7 0 0 1 3.4 0v5-7a1.7 1.7 0 0 1 3.4 0v7-5a1.7 1.7 0 0 1 3.4 0v6-3a1.7 1.7 0 0 1 3.4 0v7q-1 6-7 6-4 0-6-3l-5-6q0-4 4.4 0Z',
minus:'M5 12h14',save:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',restore:'M4 15v5h16v-5M12 15V3M7 8l5-5 5 5',
card:'M6 7h15v13H6zM3 16V4h14M10 12h7m-7 4h4',text:'M4 7V4h16v3m-8-3v16m-4 0h8',photo:'M3 3h18v18H3zM3 17l6-6 5 5 3-3 4 4M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'
}
function icon(name,size=22){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?3.6:2.15)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'}
