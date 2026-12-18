// A small set of stroke icons, three fictional doctors and a district chamber.
const paths={
  search:'M20.8 20.8 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
  ticket:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4Z M15 5v2m0 4v2m0 4v2',
  desk:'M3 3h18v13H3Z M8 21h8m-4-5v5m-5-9V9m5 3V6m5 6v-2',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
  calendar:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2Z M3 9h18M8 2v4m8-4v4M8 13h1m3 0h1m3 0h1M8 17h1m3 0h1',
  check:'M4 12l5 5L20 6',close:'M6 6l12 12M6 18 18 6',
  plus:'M5 12h14M12 5v14',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
  user:'M5 21v-2a7 6 0 0 1 14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  people:'M2 20v-1a6 5 0 0 1 12 0v1M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 3a4 4 0 0 1 0 8m1 3q5 1 5 6',
  doctor:'M5 3H3v6a5 5 0 0 0 10 0V3h-2M8 14v2a5.5 5 0 0 0 11 0v-3M21.5 10.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  back:'M15 5l-7 7 7 7',phone:'M5 3h4l1 5-3 2q2 5 7 7l2-3 5 1v4q0 3-4 2C9 19 5 15 3 7q-1-4 2-4Z',
  refresh:'M20 11a8 8 0 1 0-1 6M20 5v6h-6'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
}
const logo='<svg aria-hidden="true" viewBox="0 0 44 44" width="42" height="42"><rect width="44" height="44" rx="14" fill="#006958"/><path fill="#fff" d="M17 10h10v7h7v10h-7v7H17v-7h-7V17h7Z"/><circle cx="34" cy="10" r="5" fill="#ffbd68" stroke="#006958" stroke-width="2"/></svg>';
function avatar(id) {
  const man=id==='r', scarf=id==='s';
  const bg=man?'#fce6c7':scarf?'#e4e2fb':'#c7ebe3';
  const skin=man?'#bd7249':'#de9267', hair='#223849', shirt=man?'#356a93':scarf?'#735b99':'#087d76';
  return `<svg class="avatar" aria-hidden="true" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="50" fill="${bg}"/>
  <path d="M26 67Q19 7 50 10T76 67" fill="${scarf?shirt:hair}" ${man?'opacity="0"':''}/>
  <path d="M12 82Q17 64 50 63T88 82Q52 118 12 82" fill="white"/>
  <path d="M39 54h22v18L50 87 39 72" fill="${skin}"/>
  <path d="M35 65l15 11 15-11-12 34h-6" fill="${shirt}"/>
  <path d="M39 61l-9 9 8 3-5 5 14 20m14-37 9 9-8 3 5 5-14 20" fill="#ecf5f5" stroke="#b4cfd4"/>
  <ellipse cx="50" cy="40" rx="19" ry="23" fill="${skin}"/>
  <path d="${man?'M30 42Q22 13 39 16Q48 5 64 15Q79 12 69 43L63 27Q47 34 36 29Z':scarf?'M26 46Q24 9 50 9T75 46L65 51Q71 32 53 23Q48 32 34 33L34 52Z':'M29 44Q20 10 49 12Q80 9 70 45L66 34Q52 32 44 23Q43 31 33 35Z'}" fill="${scarf?shirt:hair}"/>
  <g fill="${hair}"><circle cx="42" cy="41" r="1.9"/><circle cx="58" cy="41" r="1.9"/></g>
  <path d="M39 36q3-2 6 0m10 0q3-2 6 0M45 51q5 4 10 0" fill="none" stroke="#60372f" stroke-width="1.8" stroke-linecap="round"/>
  ${man?'<path d="M33 47q17 22 34 0-3 18-17 18T33 47" fill="#233749"/>':''}
  ${!scarf?'<path d="M34 38h14v5q0 5-7 4t-7-9m18 0h14q0 8-7 9t-7-4Zm-4 2h4" fill="none" stroke="#203440" stroke-width="1.6"/>':'<path d="M30 41q3 20 20 23 18-3 21-23l3 25-22 19-25-17Z" fill="#735b99"/>'}
  <path d="M34 64q-13 6-6 19m37-19q10 3 10 16" stroke="#275368" stroke-width="2.5" fill="none"/>
  <circle cx="75" cy="82" r="4.5" fill="#275368"/><circle cx="75" cy="82" r="2.5" fill="#fff"/>
  </svg>`;
}
const scene=`<svg class="scene" aria-hidden="true" viewBox="0 0 400 160" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="286" cy="64" r="49" fill="#ffcf87"/>
<path d="M4 145Q18 90 54 96Q54 58 115 86T197 121L335 87Q388 55 400 113V160H0Z" fill="#afe2cf"/>
<path d="M2 157Q36 115 80 128T171 127L400 117V160H0" fill="#65bba4"/>
<g stroke="#267e77" stroke-width="2.5" stroke-linecap="round"><path d="M73 42q8-5 14 2 5-10 12-9M38 63q6-4 11 2 2-7 9-8M332 38q7-4 12 1 4-9 11-8"/></g>
<path fill="#fff" d="M115 106V64h53V41h71v43h65v65H115Z"/>
<path fill="#92c9c2" d="M115 65h53v82h-53Zm124 20h65v64h-65Z"/>
<path fill="#1f7774" d="M108 60h60v7h-60Zm55-24h81v8h-81Zm76 42h70v8h-70Z"/>
<path d="M198 54h11v9h9v11h-9v9h-11v-9h-9V63h9" fill="#e87b54"/>
<path d="M181 148v-39h46v39M127 80h10v14h-10Zm18 0h10v14h-10Zm-18 25h10v14h-10Zm18 0h10v14h-10Zm108-7h12v14h-12Zm23 0h12v14h-12Z" fill="#2b696b"/>
<path d="M203 113v35" stroke="#cff0df" stroke-width="3"/><path fill="#4aa495" d="M174 100h60v11h-60Z"/>
<path d="M149 160l35-14h40l45 14" fill="#fff1cf"/>
<g fill="#329583"><ellipse cx="94" cy="100" rx="23" ry="39"/><ellipse cx="327" cy="98" rx="23" ry="43"/><ellipse cx="361" cy="120" rx="17" ry="26"/></g>
<path d="M94 149V89m0 30-11-14m11-3 8-10m225 57V81m0 28 11-13m-11 29-13-16m47 41v-36" stroke="#155f60" stroke-width="3.5" stroke-linecap="round"/>
<path d="M15 160q0-31 35-24 12-20 27-6 42-7 54 30m136 0q2-28 30-27 11-11 25 5 19-2 24 18 33-27 54-11v15" fill="#207969"/>
<path d="M183 147h44" stroke="#38737c" stroke-width="4"/>
</svg>`;
