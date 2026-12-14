
'use strict';
/* Ícones desenhados do jogo (SVG próprio, traço teal/âmbar) — sem emoji de interface */
var ICON_PATHS={
 fish:'<path d="M3 12c2.6-3.4 6-5.2 9.6-5.2 3 0 5.6 1.4 7.4 3.4L21.6 7v10l-1.6-3.2c-1.8 2-4.4 3.4-7.4 3.4C9 17.2 5.6 15.4 3 12Z"/><circle class="accF" cx="7.4" cy="11" r="1.15"/><path d="M11 7.4c1.2 1.4 1.2 7.8 0 9.2"/>',
 puffer:'<circle cx="11" cy="12.5" r="6.4"/><path d="M11 6.1V3.6M6.6 8 4.8 6.2M15.4 8l1.8-1.8M5 12.5H2.6M17.4 12.5l3.4-2.6v5.2l-3.4-2.6"/><circle class="accF" cx="9" cy="11.4" r="1.1"/><path d="M7.6 15.4c1 .8 2.4.8 3.4 0"/>',
 shark:'<path d="M2.6 15.5c3.8-4.6 8.6-7 13-6.6l5.8-3.4-1.2 5.2c.8 1.4.8 3-.2 4.4l1.4 4-6-2.2c-4.4 1.6-9.4 1-12.8-1.4Z"/><circle class="accF" cx="7.2" cy="13.2" r="1.1"/><path d="M4.6 16.4c1.6.7 3.4.7 5 0l-.8 1.4M11 9.6l1.8-3.8 1.6 3.4"/>',
 eel:'<path d="M4 18.5c4.5 0 4.5-5 9-5s4.5-5 7-5"/><path d="M16.4 5.2c1.8-.6 3.6.4 4.1 2.2-.9 1.5-2.8 2-4.5 1.1"/><circle class="accF" cx="18.6" cy="6.6" r="1"/><path d="M4 18.5l-1.4 2M8.5 15.6l.4 2.6M13 10.6l.4 2.6"/>',
 crab:'<ellipse cx="12" cy="14" rx="5.4" ry="3.8"/><circle cx="6.2" cy="7.6" r="2.6"/><circle cx="17.8" cy="7.6" r="2.6"/><path d="M7.6 10.4 9 11.6M16.4 10.4 15 11.6M6.8 15.6 3.4 17M7.4 17.4 4.6 20M17.2 15.6l3.4 1.4M16.6 17.4l2.8 2.6"/><circle class="accF" cx="10.2" cy="13.2" r=".95"/><circle class="accF" cx="13.8" cy="13.2" r=".95"/>',
 shell:'<path d="M12 20.5a8.5 8.5 0 1 1 8.5-8.5c0 4-3 6.8-6.6 6.8a5 5 0 0 1-4.9-5.2c0-2.4 1.9-4.3 4.2-4.3a3 3 0 0 1 2.9 3.1c0 1.4-1.1 2.5-2.4 2.5"/>',
 seahorse:'<path d="M15.5 3.8 13 6.2c2.8.8 4.4 3.2 4.2 6-.2 3.4-2.6 5.4-5.6 5.6-2.2.2-4 1.6-4.2 3.6-.1 1.6 1.2 2.9 2.8 2.7 1.3-.2 2.2-1.3 2-2.6"/><path d="M13 6.2 10.6 5M14.6 12.4h3M13.8 15.6h2.8"/><circle class="accF" cx="15.8" cy="5.6" r="1"/>',
 jelly:'<path d="M5 11a7 7 0 0 1 14 0c0 1.2-1 2-2.2 2H7.2C6 13 5 12.2 5 11Z"/><path d="M8 13.4c-1 2.4 1 3.4 0 6M12 13.4c-1 2.4 1 3.4 0 6.6M16 13.4c-1 2.4 1 3.4 0 6"/><circle class="accF" cx="9.4" cy="9" r=".9"/><circle class="accF" cx="14.6" cy="9" r=".9"/>',
 ray:'<path d="M12 4.5c2.8 3.4 6.4 5.4 10 6-3.2 2.2-6.6 3.2-10 3.2s-6.8-1-10-3.2c3.6-.6 7.2-2.6 10-6Z"/><path d="M12 13.7c.2 2.6-.6 4.8-2.4 6.6"/><circle class="accF" cx="10.2" cy="9.6" r=".9"/><circle class="accF" cx="13.8" cy="9.6" r=".9"/>',
 worm:'<path d="M4 17c3-6 6-9 9.5-9.6C17 6.8 20 8.6 20 11.4c0 2.2-2 3.6-4.2 3.4"/><path d="M7.2 13.4l1.8 1.8M10.6 10.2l1.8 1.8M14.4 8.2l1.4 2"/><circle class="accF" cx="18.4" cy="10.2" r="1"/>',
 kelp:'<path d="M8 21c-1.6-4.6 1.8-6.8.4-11C7.2 6.6 5.4 5.2 5.6 3c2.6 1.2 4.2 3.6 4.4 6.6.2 4-1.4 7.4.4 11.4"/><path d="M15.5 21c1.8-4.4-1.4-6.6.2-10.4 1.3-3.2 3-4.8 2.6-7.2-2.4 1-3.8 3.2-4 6-.2 3.8 1.2 7-.4 11.6"/><path d="M4.5 21h15"/>',
 mushroom:'<path d="M4 11.5a8 6.4 0 0 1 16 0c-2.6 1.2-5.2 1.7-8 1.7s-5.4-.5-8-1.7Z"/><path d="M9.4 13.2 8.6 19c0 1.2 1.5 2 3.4 2s3.4-.8 3.4-2l-.8-5.8"/><circle class="accF" cx="9" cy="8.6" r="1.05"/><circle class="accF" cx="14.8" cy="7.4" r=".85"/>',
 coral:'<path d="M12 21v-6.5M12 14.5c-3 0-5.4-2.2-5.6-5.4M12 12c3.2-.2 5.4-2.6 5.4-6M6.4 9.1 4.6 6M6.6 10.6 4 10M17.4 6l1.8-2.6M17.2 8.6l2.8-.8M12 14.5c-.2-3 .8-5.4 2.8-7"/><path d="M6 21h12"/>',
 anemone:'<circle cx="12" cy="13.5" r="3.2"/><path d="M12 10.3V4.8M8.6 11 5.4 6.4M15.4 11l3.2-4.6M6.8 13.5H3M17.2 13.5H21M9 16.6l-2.4 3.6M15 16.6l2.4 3.6"/><circle class="accF" cx="12" cy="13.5" r="1.1"/>',
 sprout:'<path d="M12 21v-8"/><path d="M12 13c0-3.4-2.6-5.6-6.4-5.6 0 3.8 2.2 6 6.4 5.6ZM12 11c0-3.2 2.4-5.2 6-5.2 0 3.6-2 5.6-6 5.2Z"/><path d="M5 21h14"/>',
 hex:'<path d="M12 3.2 19.4 7.5v9L12 20.8 4.6 16.5v-9Z"/><path class="acc" d="M8.6 9.4 12 7.5l3.4 1.9v4.2L12 15.5l-3.4-1.9Z"/>',
 diamond:'<path d="M12 2.8 18.6 9 12 21.2 5.4 9Z"/><path d="M5.4 9h13.2M12 2.8 9 9l3 12.2L15 9Z"/>',
 spark:'<path d="M12 3l1.7 5.6L19.5 10l-5.8 1.4L12 17l-1.7-5.6L4.5 10l5.8-1.4Z"/><circle class="accF" cx="18.6" cy="17.4" r="1.1"/><circle class="accF" cx="5.6" cy="18.8" r=".9"/>',
 ingot:'<path d="M6.5 8.5h11l2.6 7H3.9Z"/><path d="M6.5 8.5 8.6 15.5M17.5 8.5l-2.1 7M3.9 19.5h16.2"/>',
 plate:'<rect x="3.5" y="7" width="17" height="10" rx="1.6"/><circle class="accF" cx="7" cy="10.4" r="1"/><circle class="accF" cx="17" cy="10.4" r="1"/><circle class="accF" cx="7" cy="13.6" r="1"/><circle class="accF" cx="17" cy="13.6" r="1"/>',
 circuit:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 7V3.8M14 7V3.8M10 20.2V17M14 20.2V17M7 10H3.8M7 14H3.8M20.2 10H17M20.2 14H17"/><circle class="accF" cx="12" cy="12" r="1.6"/>',
 core:'<circle cx="12" cy="12" r="3.4"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.5 5.5l2.4 2.4M16.1 16.1l2.4 2.4M18.5 5.5l-2.4 2.4M7.9 16.1l-2.4 2.4"/>',
 home:'<path d="M4 19.5v-5.2A8 8 0 0 1 20 14.3v5.2"/><path d="M2.8 19.5h18.4"/><circle cx="12" cy="14.6" r="3.1"/><path class="acc" d="M12 6.2V3.6M9.8 4.6h4.4"/>',
 radar:'<circle cx="12" cy="13" r="1.7"/><path d="M8.6 16.4a4.8 4.8 0 0 1 0-6.8M15.4 9.6a4.8 4.8 0 0 1 0 6.8M6.2 18.8a8.2 8.2 0 0 1 0-11.6M17.8 7.2a8.2 8.2 0 0 1 0 11.6"/><path d="M12 14.7V20M8.5 20.5h7"/>',
 fin:'<path d="M7 3.5c3.4 1.6 5.6 5 5.8 9.4l4.7 6.2c.5.7-.1 1.6-.9 1.4L8.4 18.6c-2.6-.6-4.2-3-3.8-5.6L7 3.5Z"/><path d="M7.4 6.4c2.2 2.4 3.4 5.4 3.6 8.8"/>',
 bubbles:'<circle cx="9" cy="14.5" r="5.6"/><circle cx="17.2" cy="8" r="3.6"/><circle cx="18.6" cy="16.8" r="2.2"/><path class="acc" d="M6.4 12.2a3.4 3.4 0 0 1 2-2.2"/>',
 flashlight:'<path d="M9.5 3.5h5l.8 4.6H8.7Z"/><path d="M9.2 8.1h5.6l-.7 11a1.6 1.6 0 0 1-1.6 1.4h-1a1.6 1.6 0 0 1-1.6-1.4Z"/><path class="acc" d="M12 12.4v3.2"/>',
 knife:'<path d="M4 20c5.5-.6 11-5.6 13.4-12.6L20 3c-6.8 1.8-12.4 7.4-14.6 13.2"/><path d="M4 20l2.8-4.4M5.4 16.6l2 2"/>',
 rocket:'<path d="M12 2.8c3 2.4 4.6 6 4.4 10.2L12 17l-4.4-4C7.4 8.8 9 5.2 12 2.8Z"/><circle cx="12" cy="9" r="2.1"/><path d="M7.6 12.4 4.4 16l3.4.6M16.4 12.4l3.2 3.6-3.4.6"/><path class="acc" d="M10.2 18.6c.4 1.2 1 2 1.8 2.6.8-.6 1.4-1.4 1.8-2.6"/>',
 goggles:'<path d="M3 9.5h18M4.5 9.5v3.2c0 2.6 2 4.4 4.4 4.4 1.8 0 2.6-1 3.1-2.4.5 1.4 1.3 2.4 3.1 2.4 2.4 0 4.4-1.8 4.4-4.4V9.5"/><path class="acc" d="M6.4 13.6 9 11M14.4 13.6 17 11"/>',
 flame:'<path d="M12 2.8c.6 3.4-1 5-2.6 6.8C7.8 11.4 6.4 13 6.4 15.4a5.8 5.8 0 0 0 11.2 0c0-2-1-3.6-2.2-5-.4 1-1 1.8-2 2.4.6-3.4-.2-7-1.4-10Z"/>',
 drop:'<path d="M12 3c3.2 4 5.4 7.2 5.4 10.4a5.4 5.4 0 0 1-10.8 0C6.6 10.2 8.8 7 12 3Z"/><path class="acc" d="M9.4 14.2a2.8 2.8 0 0 0 2 3"/>',
 cabinet:'<rect x="5" y="3.5" width="14" height="17" rx="1.6"/><path d="M12 3.5v17M9.6 10v3.4M14.4 10v3.4"/>',
 flask:'<path d="M10 3h4M10.8 3v5.2L5.6 18a2 2 0 0 0 1.8 3h9.2a2 2 0 0 0 1.8-3L13.2 8.2V3"/><path class="acc" d="M8 14.5h8"/>',
 microscope:'<path d="M10.5 3.5 14 7l-4.6 4.6L6 8.2Z"/><path d="M8.2 10.4 5.6 16h7.6M12 13.4c2.6.8 4 2.8 4 5.4M4 20.8h16"/>',
 battery:'<rect x="3" y="8" width="15" height="8.4" rx="2"/><path d="M21 11v2.4"/><path class="accF" d="M11.6 9.6 9 13h2.2l-1 2.8 3.4-3.8h-2.2Z"/>',
 batteryLow:'<rect x="3" y="8" width="15" height="8.4" rx="2"/><path d="M21 11v2.4"/><path class="accF" d="M5.4 10.4h2.6v3.6H5.4Z"/>',
 volcano:'<path d="M3 20 9.4 8.6h5.2L21 20Z"/><path d="M9.4 8.6c.8 1.4 4.4 1.4 5.2 0M12 5.4c0-1.2 1.4-1.4 1.4-2.6M8.6 15.4c1.2-1 2.2.6 3.4-.4s2.2.6 3.4-.4"/>',
 bolt:'<path class="accF" d="M13.2 2.6 5.4 13.4h4.8L8.8 21.4l7.8-10.8h-4.8Z"/>',
 sub:'<path d="M2.8 13.6c2.4-2.8 6-4.2 10-4.2 3.4 0 6.2 1.2 8.4 3.2-2 2.4-5 3.8-8.6 3.8-3.8 0-7.2-1-9.8-2.8Z"/><path d="M9.6 9.6V6.4h4.6v3M11.9 6.4V4M20.4 12.6l1.4-3M20.4 12.6l1.4 3"/><circle class="accF" cx="8" cy="13" r="1.05"/><circle class="accF" cx="12" cy="13" r="1.05"/>',
 camera:'<rect x="3" y="7.5" width="13" height="10" rx="2"/><path d="M16 11l5-2.8v8.6L16 14"/><circle cx="9.5" cy="12.5" r="2.6"/>',
 hook:'<path d="M15 3v9.4a4.6 4.6 0 1 1-9.2 0"/><path d="M15 3l-2.2 2.4M5.8 12.4 3.6 10.6M5.8 12.4l2.6-1.2"/><circle cx="15" cy="3" r="1.3"/>',
 pin:'<path d="M12 21.2S5.6 15.8 5.6 10.4a6.4 6.4 0 0 1 12.8 0c0 5.4-6.4 10.8-6.4 10.8Z"/><circle cx="12" cy="10.4" r="2.5"/>',
 backpack:'<path d="M6.5 20.5v-9a5.5 5.5 0 0 1 11 0v9"/><path d="M5 20.5h14M9.5 6.2a2.5 2.5 0 0 1 5 0"/><rect x="9" y="13.5" width="6" height="4.6" rx="1.4"/>',
 shield:'<path d="M12 3 19 5.4v6c0 4.6-3 7.8-7 9.6-4-1.8-7-5-7-9.6v-6Z"/><path class="acc" d="m8.8 11.8 2.2 2.2 4.2-4.4"/>',
 meal:'<path d="M4 16.5h16M5.4 16.5a6.6 6.6 0 0 1 13.2 0"/><path d="M12 9.9V8.2M10 8.2h4M3.4 20h17.2"/>',
 bento:'<rect x="3.5" y="8" width="17" height="11" rx="2"/><path d="M3.5 12.4h17M12 12.4V19M8.6 8c0-2 1.4-3 3.4-3s3.4 1 3.4 3"/>',
 crane:'<path d="M6 21V4.5M6 4.5h13M6 8.5 14 4.5M17.5 4.5v5"/><rect x="15" y="9.5" width="5" height="4.4" rx=".8"/><path d="M3 21h7M6 12h3.4M6 16.5h3.4"/>',
 dome:'<path d="M4 19a8 8 0 0 1 16 0"/><path d="M2.8 19h18.4M12 11v8M7.2 13.2 9.4 19M16.8 13.2 14.6 19"/>',
 swirl:'<path d="M12 12c.2-2.6 2.6-4 5-3.2 2.8 1 3.8 4.4 2.4 7-1.6 3-5.6 4-8.8 2.6C7 16.8 5.4 13 6.8 9.6 8.4 5.8 13 3.8 16.8 5.4"/><circle class="accF" cx="12" cy="12" r="1.4"/>',
 signal:'<path d="M5 19.5v-3M9.7 19.5v-6.4M14.3 19.5V9.4M19 19.5V5.6"/>',
 anchor:'<circle cx="12" cy="5.2" r="2.2"/><path d="M12 7.4V20M5.5 13.5H3.6c0 4 3.6 7 8.4 7s8.4-3 8.4-7h-1.9M5.5 13.5 4 11M5.5 13.5l2.8-.6M18.5 13.5 20 11M18.5 13.5l-2.8-.6M8.4 10.4h7.2"/>',
 petri:'<circle cx="12" cy="12" r="8.4"/><circle cx="10" cy="10.6" r="2.6"/><circle class="accF" cx="15.6" cy="14.6" r="1.2"/><circle class="accF" cx="14.8" cy="8.8" r=".9"/>',
 thermo:'<path d="M10 4a2 2 0 0 1 4 0v9.2a4.4 4.4 0 1 1-4 0Z"/><circle class="accF" cx="12" cy="17.6" r="1.9"/><path d="M12 15.8V8"/>',
 lungs:'<path d="M12 4v5.4M12 9.4c-1.8 0-3-1.2-4.4-1.2C5.4 8.2 4.4 10 4.2 13l-.3 4.6c-.1 1.6 1.2 2.8 2.8 2.6 2.4-.3 4-1.8 4.4-4.2l.9-6.6ZM12 9.4c1.8 0 3-1.2 4.4-1.2 2.2 0 3.2 1.8 3.4 4.8l.3 4.6c.1 1.6-1.2 2.8-2.8 2.6-2.4-.3-4-1.8-4.4-4.2l-.9-6.6Z"/>',
 leg:'<path d="M9 3.5h6l-.8 7.4c1.8 1.6 3.4 4 3.6 7.1l.2 2.5H9.6l1-5.4c.3-1.6-.2-3.2-1.2-4.4Z"/><path d="M9.6 20.5h9"/>',
 hammer:'<path d="M13.5 4.2c2.8-.6 5.4.8 6.8 3.2l-2.4 2.4c-.8-1.6-2.2-2.6-4-2.8Z"/><path d="m12.8 8.6-8 8a1.9 1.9 0 1 0 2.7 2.7l8-8"/><path d="M10.6 6.4 8.2 8.8l2.6 2.6 2.4-2.4"/>',
 book:'<path d="M5 4.2A1.7 1.7 0 0 1 6.7 2.8H19v16H6.7A1.7 1.7 0 0 0 5 20.2Z"/><path d="M5 18.8V4.2M19 18.8H6.7"/><path class="acc" d="M9 7.4c1.6-1 3.4-1 5 0v6c-1.6-1-3.4-1-5 0Z"/>',
 save:'<path d="M5 3.5h11L20 7.6v12.9H5Z"/><path d="M8 3.5v5h8v-5M8 20.5v-7h8v7"/>',
 sound:'<path d="M4 9.6v4.8h3.4L12 18.6V5.4L7.4 9.6Z"/><path d="M15.4 9.4a4 4 0 0 1 0 5.2M17.8 7a7.4 7.4 0 0 1 0 10"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.4 5.4l1.9 1.9M16.7 16.7l1.9 1.9M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9"/>',
 moon:'<path d="M19.6 14.8A8.4 8.4 0 1 1 9.2 4.4a6.8 6.8 0 0 0 10.4 10.4Z"/>',
 sunset:'<path d="M6.4 16a5.6 5.6 0 0 1 11.2 0"/><path d="M12 4.6v2.2M4.8 8.4l1.6 1.6M19.2 8.4l-1.6 1.6M3 19.6h18M6 22h12"/>',
 warn:'<path d="M12 3.6 21.4 20H2.6Z"/><path d="M12 10v4.4"/><circle class="accF" cx="12" cy="17.2" r="1.05"/>',
 check:'<circle cx="12" cy="12" r="8.6"/><path d="m8.2 12.4 2.6 2.6 5-5.4"/>',
 star:'<path d="m12 3.4 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.6l5.9-.8Z"/>',
 box:'<path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2Z"/><path d="M4 8.2 12 12.4l8-4.2M12 12.4V20"/>',
 lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle class="accF" cx="12" cy="15.2" r="1.4"/>',
 unlock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1.2"/><circle class="accF" cx="12" cy="15.2" r="1.4"/>',
 pushpin:'<path d="M14.5 4.5 19.5 9.5l-3 .6-3.4 3.4.6 3-2.2 2.2-1.8-4.4-4.4 4.4-1.6-1.6 4.4-4.4-4.4-1.8 2.2-2.2 3 .6 3.4-3.4Z"/>',
 search:'<circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 5 5"/>',
 modules:'<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="3.5"/>',
 log:'<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 heart:'<path d="M12 20.4S4.2 15.4 4.2 9.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 7.8 2.9c0 5.5-7.8 10.5-7.8 10.5Z"/>',
 sparkles:'<path d="M9 4l1.1 3.9L14 9l-3.9 1.1L9 14l-1.1-3.9L4 9l3.9-1.1Z"/><path d="M17.4 12.6l.8 2.8 2.8.8-2.8.8-.8 2.8-.8-2.8-2.8-.8 2.8-.8Z"/>',
 tools:'<path d="M14.8 6.2a4.2 4.2 0 0 1 5.4-4L17.6 5l1.2 2.8 2.8-1.2a4.2 4.2 0 0 1-5.4 3.4L7 19.4a1.9 1.9 0 0 1-2.7-2.7Z"/>',
 cross:'<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5Z"/>',
 beacon:'<path d="M12 10.5 5.5 6.8M12 10.5l6.5-3.7M12 13.5 5.5 17.2M12 13.5l6.5 3.7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 14.4V21M8.5 21h7"/>',
 door:'<path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M3.5 21h17"/><circle class="accF" cx="15" cy="12" r="1.2"/>',
 ladder:'<path d="M8 3v18M16 3v18M8 7.5h8M8 12h8M8 16.5h8"/>',
 window:'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.6"/><circle class="accF" cx="12" cy="3.6" r=".95"/><circle class="accF" cx="12" cy="20.4" r=".95"/><circle class="accF" cx="3.6" cy="12" r=".95"/><circle class="accF" cx="20.4" cy="12" r=".95"/>',
 brick:'<rect x="3.5" y="5.5" width="17" height="13" rx="1.4"/><path d="M3.5 10h17M3.5 14.5h17M9 5.5V10M15 10v4.5M9 14.5v4"/>',
 tank:'<path d="M9 6.5a3 3 0 0 1 6 0v11a3 3 0 0 1-6 0Z"/><path d="M12 3.5v3M10.4 3.5h3.2"/><path class="acc" d="M9 12.5h6"/>',
 compass:'<circle cx="12" cy="12" r="8.6"/><path d="m15.6 8.4-1.9 5.3-5.3 1.9 1.9-5.3Z"/>',
 help:'<circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.4A2.6 2.6 0 1 1 12 12.6v1.2"/><circle class="accF" cx="12" cy="16.8" r="1.05"/>',
 sick:'<circle cx="12" cy="12" r="8.6"/><path d="M8.4 9.6l2 2M10.4 9.6l-2 2M13.6 9.6l2 2M15.6 9.6l-2 2M8.6 16.6c1-1 2.2-1.4 3.4-1.4s2.4.4 3.4 1.4"/>',
 broom:'<path d="m15.5 3.5 5 5M13.8 5.2l5 5-3.4 3.4-5-5Z"/><path d="M12.4 11.6 6 18c-1.6 1.6-2.2 3-2.4 4.4 1.4-.2 2.8-.8 4.4-2.4l6.4-6.4"/>',
 sofa:'<path d="M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3"/><path d="M4 13.5a2 2 0 0 1 4 0v1h8v-1a2 2 0 0 1 4 0V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M6.5 19v1.6M17.5 19v1.6"/>',
 wrench:'<path d="M14.8 6.2a4.2 4.2 0 0 1 5.4-4L17.6 5l1.2 2.8 2.8-1.2a4.2 4.2 0 0 1-5.4 3.4L7 19.4a1.9 1.9 0 0 1-2.7-2.7Z"/>',
 down:'<path d="M12 4v13M6.4 12.4 12 18l5.6-5.6M5 21h14"/>',
 wave:'<path d="M2.5 9c2.4-2.2 4.8-2.2 7.2 0s4.8 2.2 7.2 0 3.4-1.8 4.6-.8M2.5 15c2.4-2.2 4.8-2.2 7.2 0s4.8 2.2 7.2 0 3.4-1.8 4.6-.8"/>',
 puzzle:'<path d="M9.5 4.5h5V8a2.5 2.5 0 1 0 2.5 2.5h2.5v9H14.5V17a2.5 2.5 0 1 0-2.5 2.5h-2.5v-9H7V8h2.5Z"/>',
 pause:'<path d="M8 5v14M16 5v14"/>',
 hourglass:'<path d="M7 3.5h10M7 20.5h10M8.5 3.5c0 5 7 5 7 8.5s-7 3.5-7 8.5M15.5 3.5c0 5-7 5-7 8.5s7 3.5 7 8.5"/>',
 slotEmpty:'<rect x="5" y="5" width="14" height="14" rx="3" stroke-dasharray="3.4 3"/>',
 basket:'<path d="M5 10h14l-1.6 9a2 2 0 0 1-2 1.6H8.6a2 2 0 0 1-2-1.6Z"/><path d="M8.5 10 12 4l3.5 6M9.5 14v3.4M14.5 14v3.4"/>',
};
function icon(name){if(!name)return '';if(name.charAt(0)==='<')return name;var p=ICON_PATHS[name];if(!p)return name;
 return '<svg class="icSvg ic-'+name+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
/* ================= dados ================= */
var ITEMS={
  titanio:{nome:'Titânio',cor:'#cbd5e1'}, cobre:{nome:'Cobre',cor:'#f59e0b'},
  quartzo:{nome:'Quartzo',cor:'#a5f3fc'}, prata:{nome:'Prata',cor:'#e2e8f0'},
  ouro:{nome:'Ouro',cor:'#facc15'}, rubi:{nome:'Cristal Rubi',cor:'#e879f9'},
  fibra:{nome:'Fibra de Kelp',cor:'#4ade80'}, cogumelo:{nome:'Cogumelo Luminoso',cor:'#c084fc'},
  coral:{nome:'Coral Cérebro',cor:'#fb923c'}, sal:{nome:'Sal',cor:'#f8fafc'},
  peixeBolha:{nome:'Peixe-Bolha',cor:'#fda4af'}, peixeCru:{nome:'Peixe Cru',cor:'#7dd3fc'},
  peixeAssado:{nome:'Peixe Assado',cor:'#fdba74'}, agua:{nome:'Água Filtrada',cor:'#38bdf8'},
  kit:{nome:'Kit Médico',cor:'#f43f5e'}, scannerQuebrado:{nome:'Scanner Danificado',cor:'#5eead4'},
  lingoteTitanio:{nome:'Lingote de Titânio',cor:'#e2e8f0'}, lingoteCobre:{nome:'Lingote de Cobre',cor:'#fb923c'},
  ligaPrata:{nome:'Liga de Prata',cor:'#fde68a'}, isca:{nome:'Isca de Predador',cor:'#fda4af'},
  marcador:{nome:'Marcador de Mapa',cor:'#fdba74'}, bateria:{nome:'Bateria',cor:'#22d3ee'},
  bateriaVazia:{nome:'Bateria Vazia',cor:'#64748b'}, geradorTermalItem:{nome:'Gerador Termal',cor:'#f97316'},
  placaTitanio:{nome:'Placa de Titânio',cor:'#bae6fd'}, circuito:{nome:'Circuito',cor:'#4ade80'},
  nucleoEnergia:{nome:'Núcleo de Energia',cor:'#facc15'}, peixeEstragado:{nome:'Peixe Estragado',cor:'#84cc16'},
  racao:{nome:'Ração Energética',cor:'#fb923c'}, tanqueReserva:{nome:'Tanque Reserva de O₂',cor:'#67e8f9'},
  construtoraQuebrada:{nome:'Construtora Danificada',cor:'#fbbf24'},
  turbinaItem:{nome:'Turbina de Fluxo',cor:'#5eead4'}, amostra:{nome:'Amostra Biológica',cor:'#a3e635'}
};
var ITEM_WEIGHT={lingoteTitanio:2,lingoteCobre:2,ligaPrata:2,placaTitanio:2,circuito:1,
  nucleoEnergia:2,scannerQuebrado:2,construtoraQuebrada:2,geradorTermalItem:4,turbinaItem:3,kit:1,agua:1};
var ITEM_SOURCE={
  titanio:'cristais teal no recife e na encosta',cobre:'veios laranja na borda do recife e na encosta',
  quartzo:'cristais claros no recife e nas cavernas',sal:'depósitos brancos na areia do recife',
  fibra:'kelp verde do recife',coral:'corais do recife',cogumelo:'cavernas e abismo',
  prata:'pepitas prateadas nas cavernas e na descida',ouro:'pedra escura na descida e no abismo',
  rubi:'cristais roxos no fundo do abismo',peixeBolha:'cardumes do recife',
  peixeCru:'peixes e arraias (estraga em ~4 min!)',lingoteTitanio:'refinador: 3 Titânio',
  lingoteCobre:'refinador: 3 Cobre',ligaPrata:'refinador: 2 Prata + 1 Ouro',
  placaTitanio:'fabricador: 1 Lingote de Titânio rende 2',circuito:'fabricador: Lingote de Cobre + Quartzo',
  nucleoEnergia:'fabricador: Placa + Circuito',bateria:'fabricador: Cobre + Quartzo',
  peixeAssado:'asse 1 Peixe Cru no fabricador (aba Comida e água)',
  agua:'fabrique de 1 Peixe-Bolha (aba Comida e água)',
  kit:'fabrique com cogumelos e fibra (aba Comida e água)',
  isca:'fabrique com peixe cru e fibra (aba Ferramentas)',
  marcador:'fabrique com cobre e quartzo (aba Ferramentas)',
  scannerQuebrado:'destroço da encosta, à direita do recife',
  construtoraQuebrada:'destroço da borda do recife, à direita do platô',
  amostra:'colete plantas com o Coletor de Amostras'
};
var CATALOG=[
 {id:'peixeBolha',cat:'Animais',ic:'puffer',nome:'Peixe-Bolha',zona:'recife raso',desc:'Guarda água filtrada no corpo. Pegue um e fabrique água pra beber.'},
 {id:'peixeLanterna',cat:'Animais',ic:'fish',nome:'Peixe-Lanterna',zona:'encosta',desc:'Brilha pra atrair comida — e, sem querer, mergulhadores famintos.'},
 {id:'arraia',cat:'Animais',ic:'ray',nome:'Arraia Fantasma',zona:'recife → encosta',desc:'Plana em silêncio total. Pacífica, rende bastante comida.'},
 {id:'caranguejo',cat:'Animais',ic:'crab',nome:'Caranguejo de Pedra',zona:'fundo arenoso',desc:'Anda pelo fundo catando restos. Comestível, com esforço.'},
 {id:'medusa',cat:'Animais',ic:'jelly',nome:'Medusa Elétrica',zona:'cavernas',desc:'Choque doloroso em quem encosta. Mantenha distância.'},
 {id:'tubarao',cat:'Animais',ic:'shark',nome:'Tubarão de Recife',zona:'encosta · AGRESSIVO',desc:'Caça qualquer coisa que se mexa. Dash e faca são seus amigos.'},
 {id:'serpente',cat:'Animais',ic:'eel',nome:'Serpente do Abismo',zona:'abismo · AGRESSIVA',desc:'Olhos vermelhos na escuridão. Não desça sem equipamento.'},
 {id:'cavaloMarinho',cat:'Animais',ic:'seahorse',nome:'Cavalo-Marinho Dourado',zona:'algas → anêmonas',desc:'Flutua em pé entre as algas, agarrado com a cauda enrolada. Só admiração.'},
 {id:'caranguejoEremita',cat:'Animais',ic:'shell',nome:'Caranguejo-Eremita',zona:'recife → planície',desc:'Carrega a casa nas costas e cata restos na areia. Comestível, com esforço.'},
 {id:'peixeVeu',cat:'Animais',ic:'fish',nome:'Peixe-Véu',zona:'recife → anêmonas',desc:'Nadadeiras rosadas como véu, em cardumes calmos. Comestível.'},
 {id:'peixeCoral',cat:'Animais',ic:'puffer',nome:'Peixe-Coral',zona:'jardins de coral',desc:'Laranja vivo entre os corais, sempre em trio. Comestível.'},
 {id:'baiacuAreia',cat:'Animais',ic:'puffer',nome:'Baiacu de Areia',zona:'recife arenoso',desc:'Lento e redondo, pastando na areia. Fácil de pegar, rende bem.'},
 {id:'sardinhaPrisma',cat:'Animais',ic:'fish',nome:'Sardinha Prisma',zona:'encosta → planície',desc:'Cardumes grandes que brilham prateados ao virar juntos.'},
 {id:'peixeBrasa',cat:'Animais',ic:'flame',nome:'Peixe-Brasa',zona:'bioma termal',desc:'Escamas de brasa viva. Só ele e os caranguejos aguentam o calor.'},
 {id:'enguiaKelp',cat:'Animais',ic:'worm',nome:'Enguia de Kelp',zona:'floresta de algas',desc:'Verde e comprida, some entre as algas gigantes. Dá choque em quem encosta.'},
 {id:'raiaVidro',cat:'Animais',ic:'ray',nome:'Raia de Vidro',zona:'colinas de anêmonas',desc:'Quase transparente, plana sobre as anêmonas rosadas.'},
 {id:'medusaAmbar',cat:'Animais',ic:'jelly',nome:'Medusa Âmbar',zona:'bioma termal',desc:'Sino dourado e choque forte. O calor não a incomoda.'},
 {id:'caranguejoTermal',cat:'Animais',ic:'crab',nome:'Caranguejo Termal',zona:'bioma termal',desc:'Casca vermelha de ferrugem quente, catando minerais nas fontes.'},
 {id:'tubaraoCinzas',cat:'Animais',ic:'shark',nome:'Tubarão de Cinzas',zona:'bioma termal · AGRESSIVO',desc:'Predador solitário das fontes termais. Cinza como cinza vulcânica.'},
 {id:'kelp',cat:'Plantas',ic:'kelp',nome:'Kelp Verde',zona:'recife raso',desc:'Fonte de fibra pra base e kits médicos.'},
 {id:'cogumelo',cat:'Plantas',ic:'mushroom',nome:'Cogumelo Luminoso',zona:'cavernas → abismo',desc:'Brilha roxo no escuro. Base do kit médico.'},
 {id:'coral',cat:'Plantas',ic:'coral',nome:'Coral Cérebro',zona:'recife',desc:'Colônias duras que guardam sais e nutrientes.'},
 {id:'anemona',cat:'Plantas',ic:'anemone',nome:'Anêmona Violeta',zona:'encosta → abismo',desc:'Tentáculos que dançam na corrente. Só admiração, sem coleta.'},
 {id:'titanio',cat:'Minérios',ic:'hex',nome:'Titânio',zona:'recife → encosta',desc:'Cristais teal incrustados em rocha escura. O metal básico da base e de quase todo equipamento.'},
 {id:'cobre',nome:'Cobre',cat:'Minérios',ic:'hex',zona:'borda do recife',desc:'Veios laranja brilhando em rocha marrom. Condutor perfeito pra boia solar, scanner e propulsor.'},
 {id:'quartzo',nome:'Quartzo',cat:'Minérios',ic:'diamond',zona:'recife → cavernas',desc:'Cristais claros sobre areia e pedra. Pra vidro da base, lâminas, lentes e circuitos.'},
 {id:'sal',nome:'Sal',cat:'Minérios',ic:'spark',zona:'areia do recife',desc:'Depósitos brancos na areia. Conserva e tempera.'},
 {id:'prata',nome:'Prata',cat:'Minérios',ic:'hex',zona:'cavernas',desc:'Pepitas prateadas em arenito claro. Metal nobre das profundezas médias.'},
 {id:'ouro',nome:'Ouro',cat:'Minérios',ic:'hex',zona:'borda do abismo',desc:'Pepitas douradas em pedra escura. Brilha até onde o sol não chega.'},
 {id:'rubi',nome:'Cristal Rubi',cat:'Minérios',ic:'diamond',zona:'fundo do abismo',desc:'Cristais roxos em rocha negra. Energia pura do abismo, o tesouro final do mergulho.'},
 {id:'base',cat:'Base e Equipamentos',ic:'home',nome:'Módulo da Base',zona:'construível',desc:'Um habitat simples no fundo do mar. O começo de tudo.'},
 {id:'scanner',cat:'Base e Equipamentos',ic:'radar',nome:'Scanner',zona:'destroços',desc:'Escaneia fragmentos de tecnologia nos destroços pra desbloquear crafts.'},
 {id:'pesPato',cat:'Base e Equipamentos',ic:'fin',nome:'Pés de Pato',zona:'fragmento na encosta',desc:'Nadadeiras que liberam o DASH pra fugir (ou alcançar) qualquer coisa.'},
 {id:'tanque',cat:'Base e Equipamentos',ic:'bubbles',nome:'Tanque Maior',zona:'fragmento na descida',desc:'Oxigênio de 100 pra 160. Desça sem pressa.'},
 {id:'lanterna',cat:'Base e Equipamentos',ic:'flashlight',nome:'Lanterna',zona:'fragmento na caverna',desc:'Um cone de luz forte pra enxergar no escuro do abismo.'},
 {id:'faca',cat:'Base e Equipamentos',ic:'knife',nome:'Faca de Sobrevivência',zona:'fragmento na caverna',desc:'Defesa contra predadores. Três cortes e eles fogem.'},
 {id:'propulsor',cat:'Base e Equipamentos',ic:'rocket',nome:'Propulsor',zona:'fragmento no abismo',desc:'Nade bem mais rápido e recarregue o dash em metade do tempo.'},
 {id:'traje',cat:'Base e Equipamentos',ic:'goggles',nome:'Traje Reforçado',zona:'fragmento no abismo',desc:'Metade do dano e sem gasto extra de O₂ na pressão do fundo.'},
 {id:'refinador',cat:'Base e Equipamentos',ic:'flame',nome:'Refinador de Metais',zona:'fragmento na encosta',desc:'Funde 3 minérios brutos num lingote, com tempo de refino. Lingotes destravam os crafts avançados.'},
 {id:'purificador',cat:'Base e Equipamentos',ic:'drop',nome:'Purificador de Água',zona:'módulo da base',desc:'Produz água filtrada sozinho, se a base tiver energia.'},
 {id:'canteiro',cat:'Base e Equipamentos',ic:'sprout',nome:'Canteiro de Algas',zona:'módulo da base',desc:'Cultiva fibra de kelp e cogumelos luminosos com o tempo.'},
 {id:'armario',cat:'Base e Equipamentos',ic:'cabinet',nome:'Armário de Armazenamento',zona:'módulo da base',desc:'Guarde o excedente de minérios e lingotes: na base, o que está no armário conta pro crafting junto com a mochila.'},
 {id:'sonar',cat:'Base e Equipamentos',ic:'radar',nome:'Sonar da Base',zona:'fragmento na caverna',desc:'Um ping revela o fragmento ou destroço mais próximo e ilumina recursos ao redor.'},
 {id:'biorreator',cat:'Base e Equipamentos',ic:'flask',nome:'Biorreator',zona:'módulo avançado',desc:'Queima fibra, cogumelos e peixes e vira energia pra base.'},
 {id:'aquario',cat:'Base e Equipamentos',ic:'fish',nome:'Aquário / Incubadora',zona:'módulo avançado',desc:'Cria peixes-bolha e peixes comestíveis ao longo do tempo.'},
 {id:'laboratorio',cat:'Base e Equipamentos',ic:'microscope',nome:'Laboratório de Amostras',zona:'módulo avançado',desc:'Analise amostras e revele entradas do catálogo sem precisar mergulhar até lá.'},
 {id:'recarga',cat:'Base e Equipamentos',ic:'battery',nome:'Estação de Recarga',zona:'módulo avançado',desc:'Recarrega baterias vazias e a energia do mini-sub e do drone.'},
 {id:'solar',cat:'Base e Equipamentos',ic:'sun',nome:'Boia Solar',zona:'superfície sobre a base',desc:'Boia com painéis flutuando na superfície, cabo ligado na base: +40 de energia de dia, zero à noite. Pode ter várias — somam.'},
 {id:'geradorTermal',cat:'Base e Equipamentos',ic:'volcano',nome:'Gerador Termal',zona:'fragmento na caverna',desc:'Instale numa fonte termal e gere +60 pra base, dia e noite. Um por fonte; vários somam.'},
 {id:'cortador',cat:'Base e Equipamentos',ic:'bolt',nome:'Cortador de Plasma',zona:'fragmento na descida',desc:'Segure PEGAR/E pra cortar compartimentos e coletar minério rápido e em dobro. Gasta bateria; recarregue na base.'},
 {id:'submersivel',cat:'Base e Equipamentos',ic:'sub',nome:'Mini-Submersível',zona:'fragmento na descida',desc:'Pilotável, rápido e com oxigênio próprio. Gasta energia — recarregue na base.'},
 {id:'drone',cat:'Base e Equipamentos',ic:'camera',nome:'Drone Câmera',zona:'fragmento no abismo',desc:'Explore à frente com segurança. Alcance e bateria limitados.'},
 {id:'isca',cat:'Base e Equipamentos',ic:'hook',nome:'Isca de Predador',zona:'fabricável',desc:'Jogue pra distrair tubarões e serpentes por alguns segundos.'},
 {id:'marcador',cat:'Base e Equipamentos',ic:'pin',nome:'Marcador de Mapa',zona:'fabricável',desc:'Farol colocável no fundo do mar. Nunca mais se perca.'},
 {id:'bateria',cat:'Base e Equipamentos',ic:'battery',nome:'Bateria',zona:'fabricável',desc:'Energia reserva pro mini-sub e pro drone. Recarregue a vazia na estação.'},
 {id:'lingoteTitanio',cat:'Minérios',ic:'ingot',nome:'Lingote de Titânio',zona:'refinador',desc:'Titânio fundido e purificado. Base dos equipamentos avançados.'},
 {id:'lingoteCobre',cat:'Minérios',ic:'ingot',nome:'Lingote de Cobre',zona:'refinador',desc:'Cobre fundido, condutor perfeito pra eletrônica.'},
 {id:'ligaPrata',cat:'Minérios',ic:'ingot',nome:'Liga de Prata',zona:'refinador',desc:'Prata e ouro fundidos juntos. Material de ponta pro drone.'},
 {id:'placaTitanio',cat:'Minérios',ic:'plate',nome:'Placa de Titânio',zona:'fabricador',desc:'Lingote laminado: 1 lingote rende 2 placas. Estrutura de equipamentos avançados.'},
 {id:'circuito',cat:'Minérios',ic:'circuit',nome:'Circuito',zona:'fabricador',desc:'Lingote de cobre e quartzo viram eletrônica pra sonar, laboratório e drone.'},
 {id:'nucleoEnergia',cat:'Minérios',ic:'core',nome:'Núcleo de Energia',zona:'fabricador',desc:'Placa e circuito combinados. Coração do mini-sub e do propulsor.'},
 {id:'mochila',cat:'Base e Equipamentos',ic:'backpack',nome:'Mochila Reforçada',zona:'fabricável',desc:'Capacidade de carga de 24 pra 34. Menos idas e vindas, mais exploração.'},
 {id:'casco',cat:'Base e Equipamentos',ic:'shield',nome:'Casco Reforçado',zona:'fragmento do traje',desc:'Mini-sub aguenta 320 m de pressão em vez de 235 m.'},
 {id:'racao',cat:'Base e Equipamentos',ic:'bento',nome:'Ração Energética',zona:'laboratório',desc:'Receita do laboratório: fome cheia, nado +18% e O₂ −30% por 150 s.'},
 {id:'tanqueReserva',cat:'Base e Equipamentos',ic:'tank',nome:'Tanque Reserva de O₂',zona:'laboratório',desc:'Receita do laboratório: +45 de oxigênio na hora, onde você estiver.'},
 {id:'construtora',cat:'Base e Equipamentos',ic:'crane',nome:'Ferramenta Construtora',zona:'destroço do recife',desc:'Sem ela não há base. Repare e construa o habitat no platô.'},
 {id:'salaBase',cat:'Base e Equipamentos',ic:'home',nome:'Sala Habitat',zona:'modo construção',desc:'Sala nova encostada na base, em corte lateral: amplia o interior caminhável com +3 espaços de máquina.'},
 {id:'cupulaBase',cat:'Base e Equipamentos',ic:'dome',nome:'Cúpula de Observação',zona:'modo construção',desc:'Cúpula de vidro pra ver o mar de dentro da base. Consome integridade — reforce a estrutura.'},
 {id:'fundacaoBase',cat:'Base e Equipamentos',ic:'crane',nome:'Fundação e Reforço',zona:'modo construção',desc:'Fundação com pernas, antepara e painel de reforço aumentam a integridade e permitem empilhar salas.'},
 {id:'turbina',cat:'Base e Equipamentos',ic:'swirl',nome:'Turbina de Fluxo',zona:'destroço termal',desc:'Gera +28 numa correnteza, dia e noite (sem transmissor, metade). Uma por correnteza; várias somam.'},
 {id:'transmissor',cat:'Base e Equipamentos',ic:'signal',nome:'Transmissor de Energia',zona:'floresta de algas',desc:'Liga geradores distantes à base sem perder metade da energia.'},
 {id:'bancoBaterias',cat:'Base e Equipamentos',ic:'battery',nome:'Banco de Baterias',zona:'módulo avançado',desc:'Dobra a bateria da base (60 → 120): segura a noite inteira com folga.'},
 {id:'doca',cat:'Base e Equipamentos',ic:'anchor',nome:'Doca do Mini-Sub',zona:'planície gramínea',desc:'Recarrega o mini-sub rápido ao lado da base.'},
 {id:'coletor',cat:'Base e Equipamentos',ic:'petri',nome:'Coletor de Amostras',zona:'colinas de anêmonas',desc:'Plantas coletadas rendem amostras pro laboratório e pros biomods.'},
 {id:'biomodCalor',cat:'Base e Equipamentos',ic:'thermo',nome:'Adaptação ao Calor',zona:'laboratório',desc:'Biomod: tolerância à água termal do bioma vulcânico.'},
 {id:'biomodFolego',cat:'Base e Equipamentos',ic:'lungs',nome:'Adaptação de Fôlego',zona:'laboratório',desc:'Biomod: oxigênio máximo +35.'},
 {id:'biomodVelocidade',cat:'Base e Equipamentos',ic:'leg',nome:'Adaptação de Nado',zona:'laboratório',desc:'Biomod: nado +10% permanente.'},
 {id:'biomodDigestao',cat:'Base e Equipamentos',ic:'meal',nome:'Adaptação de Digestão',zona:'laboratório',desc:'Biomod: fome e sede caem bem mais devagar.'}
];
/* secoes: base | equip | vida.  desbloqueio: 'inicio' | 'scannerQuebrado' | fragmento escaneado */
var RECIPES=[
 {id:'base',secao:'base',ic:'home',nome:'Módulo Habitat',desc:'Sala habitável que dá pra entrar: máquinas dentro, geradores fora. No grande platô de areia do recife.',
  custo:{titanio:4,quartzo:2},unico:1,construir:1,precisa:'equip:construtora',
  dicaBloqueio:'Pegue e repare a Ferramenta Construtora no destroço da borda do recife.'},
 {id:'solar',secao:'base',ic:'sun',nome:'Boia Solar',desc:'Boia com painéis flutuando na superfície, cabo ligado na base: +40 de energia de dia, zero à noite (a bateria segura). Pode construir VÁRIAS — cada uma soma. Posicione na superfície com o '+icon('hammer')+' Construir (B) ou instale aqui.',
  custo:{quartzo:1,cobre:2},multi:1,precisaBase:1},
 {id:'fabricadorBase',secao:'base',ic:'tools',nome:'Fabricador da Base',desc:'Fabrique equipamentos na base, sem voltar à cápsula. Consome 5 de energia.',
  custo:{titanio:3,cobre:1},unico:1,precisaBase:1},
 {id:'suporteVida',secao:'base',ic:'heart',nome:'Gerador de Oxigênio',desc:'Oxigênio rápido e recuperação de vida perto do habitat. Consome 10 de energia.',
  custo:{titanio:2,fibra:2},unico:1,precisaBase:1},
 {id:'farol',secao:'base',ic:'beacon',nome:'Farol da Base',desc:'Um marcador mostra a direção da sua base de qualquer lugar do mar.',
  custo:{cobre:1,quartzo:1},unico:1,precisaBase:1},
 {id:'purificador',secao:'modulos',ic:'drop',nome:'Purificador de Água',desc:'Produz 1 Água Filtrada a cada ~40 s (guarda até 3). Consome 10 de energia.',
  custo:{titanio:2,quartzo:1,cobre:1},unico:1,precisaBase:1},
 {id:'canteiro',secao:'modulos',ic:'sprout',nome:'Canteiro de Algas',desc:'Cultiva Fibra de Kelp e Cogumelos Luminosos com o tempo. Consome 5 de energia.',
  custo:{titanio:1,fibra:2,quartzo:1},unico:1,precisaBase:1},
 {id:'armario',secao:'modulos',ic:'cabinet',nome:'Armário de Armazenamento',desc:'Guarde e retire minérios e lingotes na base. O que estiver no armário serve pro crafting (fabricador e máquinas) junto com a mochila.',
  custo:{titanio:2},unico:1,precisaBase:1},
 {id:'refinador',secao:'modulos',ic:'flame',nome:'Refinador de Metais',desc:'Funde minérios brutos em lingotes: coloque 3 nos slots, funda e colete. Consome 15 de energia e destrava os módulos avançados.',
  custo:{titanio:3,cobre:2,quartzo:1},unico:1,precisaBase:1,precisa:'frag:refinador',
  dicaBloqueio:'Escaneie o fragmento do refinador junto ao destroço da encosta.'},
 {id:'sonar',secao:'modulos',ic:'radar',nome:'Sonar da Base',desc:'Botão SONAR (ou tecla R): ping revela fragmento/destroço próximo e recursos ao redor. Consome 10.',
  custo:{circuito:1,quartzo:1},unico:1,precisaBase:1,precisa:'frag:sonar',
  dicaBloqueio:'Escaneie o fragmento do sonar dentro da caverna luminosa.'},
 {id:'geradorTermal',secao:'modulos',ic:'volcano',nome:'Gerador Termal',desc:'Fabrique, leve até uma fonte termal e instale com PEGAR: +60 de energia dia e noite. Pode instalar vários, um por fonte — somam.',
  custo:{titanio:3,cobre:2},multi:1,precisa:'frag:termal',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento junto à fonte termal, dentro da caverna.'},
 {id:'biorreator',secao:'modulos',ic:'flask',nome:'Biorreator',desc:'Alimente com fibra, cogumelos ou peixes pelo Fabricar: gera 35 de energia enquanto tiver combustível.',
  custo:{titanio:3,fibra:2,cobre:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'aquario',secao:'modulos',ic:'fish',nome:'Aquário / Incubadora',desc:'Cria peixes-bolha e peixes comestíveis ao longo do tempo. Consome 10 de energia.',
  custo:{quartzo:2,titanio:2,fibra:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'laboratorio',secao:'modulos',ic:'microscope',nome:'Laboratório de Amostras',desc:'Analise amostras pelo Fabricar e revele entradas do catálogo. Consome 10 de energia.',
  custo:{circuito:1,quartzo:1,placaTitanio:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'recarga',secao:'modulos',ic:'battery',nome:'Estação de Recarga',desc:'Recarrega baterias vazias e a energia do mini-sub e do drone. Consome 10 de energia.',
  custo:{circuito:1,cobre:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'scanner',secao:'equip',ic:'radar',nome:'Scanner (reparar)',desc:'Conserte o scanner achado nos destroços. Segure PEGAR/E num fragmento pra escanear.',
  custo:{titanio:1,cobre:1},unico:1,precisa:'scannerQuebrado',local:'fabricador',
  dicaBloqueio:'Ache o scanner danificado no destroço da encosta, à direita do recife.'},
 {id:'pesPato',secao:'equip',ic:'fin',nome:'Pés de Pato',desc:'Libera o DASH (Espaço / botão DASH) com esteira de bolhas e nada um pouco mais rápido.',
  custo:{fibra:3,titanio:1},unico:1,precisa:'frag:pesPato',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento junto ao destroço da encosta.'},
 {id:'lanterna',secao:'equip',ic:'flashlight',nome:'Lanterna',desc:'Cone de luz forte à frente. Essencial nas cavernas e no abismo.',
  custo:{cobre:1,quartzo:1},unico:1,precisa:'frag:lanterna',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento na saída da caverna luminosa.'},
 {id:'faca',secao:'equip',ic:'knife',nome:'Faca de Sobrevivência',desc:'Ataque com X / botão FACA e colete mais rápido e com chance de rendimento extra. Gasta durabilidade; repare no fabricador.',
  custo:{titanio:1,quartzo:1},unico:1,precisa:'frag:faca',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento dentro da caverna luminosa.'},
 {id:'tanque',secao:'equip',ic:'bubbles',nome:'Tanque Maior',desc:'Oxigênio máximo sobe de 100 para 160.',
  custo:{titanio:3,quartzo:1},unico:1,precisa:'frag:tanque',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento no destroço da descida, depois da caverna.'},
 {id:'cortador',secao:'equip',ic:'bolt',nome:'Cortador de Plasma',desc:'Segure PEGAR/E num compartimento selado de destroço pra abrir e pegar o loot.',
  custo:{placaTitanio:1,cobre:1,quartzo:1},unico:1,precisa:'frag:cortador',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento do cortador no destroço da descida.'},
 {id:'submersivel',secao:'equip',ic:'sub',nome:'Mini-Submersível',desc:'Pilotável: rápido, oxigênio próprio e luz forte. Gasta energia; recarregue na base. PEGAR perto dele pra pilotar.',
  custo:{placaTitanio:3,nucleoEnergia:1,quartzo:2,prata:1},unico:1,precisa:'frag:submersivel',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento do mini-sub na descida, antes do destroço.'},
 {id:'propulsor',secao:'equip',ic:'rocket',nome:'Propulsor',desc:'Velocidade +40% e dash recarrega duas vezes mais rápido.',
  custo:{nucleoEnergia:1,placaTitanio:1,prata:1},unico:1,precisa:'frag:propulsor',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento no grande destroço do fundo do abismo.'},
 {id:'traje',secao:'equip',ic:'goggles',nome:'Traje Reforçado',desc:'Metade do dano, O₂ normal no fundo, limite de pressão de 305 m e proteção contra água termal.',
  custo:{placaTitanio:1,prata:1,fibra:1},unico:1,precisa:'frag:traje',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento na beira da queda pro abismo.'},
 {id:'drone',secao:'equip',ic:'camera',nome:'Drone Câmera',desc:'Botão DRONE (ou tecla V): explore à frente com segurança. Alcance e bateria limitados.',
  custo:{ligaPrata:1,circuito:1,quartzo:1},unico:1,precisa:'frag:drone',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento do drone no grande destroço do abismo.'},
 {id:'agua',secao:'vida',ic:'drop',nome:'Água Filtrada',desc:'Feita do peixe-bolha. Beba tocando no item do inventário.',custo:{peixeBolha:1}},
 {id:'peixeAssado',secao:'vida',ic:'meal',nome:'Peixe Assado',desc:'Fome +55 e buff por 90 s: nado +12% e consumo de O₂ −20%. Coma tocando no inventário.',custo:{peixeCru:1}},
 {id:'kit',secao:'vida',ic:'cross',nome:'Kit Médico',desc:'Recupera 50 de vida. Use tocando no item do inventário.',custo:{cogumelo:2,fibra:1}},
 {id:'isca',secao:'vida',ic:'hook',nome:'Isca de Predador',desc:'Jogue com Q ou tocando no inventário: distrai tubarão e serpente por alguns segundos.',
  custo:{peixeCru:1,fibra:1}},
 {id:'marcador',secao:'vida',ic:'pin',nome:'Marcadores de Mapa ×3',desc:'Coloque com M ou tocando no inventário. Farol no fundo do mar; PEGAR perto recolhe.',
  custo:{cobre:1,quartzo:1}},
 {id:'bateria',secao:'vida',ic:'battery',nome:'Bateria',desc:'Toque no inventário pra recarregar o mini-sub, o drone e o cortador. A vazia volta na estação de recarga.',
  custo:{cobre:1,quartzo:1}},
 {id:'placaTitanio',secao:'componentes',ic:'plate',nome:'Placa de Titânio ×2',desc:'Lamine 1 lingote em 2 placas, estrutura dos equipamentos avançados.',
  custo:{lingoteTitanio:1},rende:2,tempo:6,local:'fabricador',precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador pra produzir lingotes e laminar placas.'},
 {id:'circuito',secao:'componentes',ic:'circuit',nome:'Circuito',desc:'Eletrônica pra sonar, laboratório, recarga e drone.',
  custo:{lingoteCobre:1,quartzo:1},tempo:8,local:'fabricador',precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador pra fundir cobre e montar circuitos.'},
 {id:'nucleoEnergia',secao:'componentes',ic:'core',nome:'Núcleo de Energia',desc:'Placa e circuito combinados: coração do mini-sub e do propulsor.',
  custo:{placaTitanio:1,circuito:1},tempo:10,local:'fabricador',precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador e produza placa e circuito primeiro.'},
 {id:'mochila',secao:'equip',ic:'backpack',nome:'Mochila Reforçada',desc:'Capacidade de carga de 24 pra 34 de peso. Explore mais longe sem voltar toda hora.',
  custo:{fibra:3,titanio:1},unico:1,tempo:9,local:'fabricador'},
 {id:'casco',secao:'equip',ic:'shield',nome:'Casco Reforçado do Mini-Sub',desc:'Pressão máxima do mini-sub sobe de 235 m pra 320 m. Sem ele, o casco range e perde energia no fundo.',
  custo:{placaTitanio:2,prata:1},unico:1,tempo:14,local:'fabricador',precisa:'frag:traje',
  dicaBloqueio:'Escaneie o fragmento do traje na beira da queda pro abismo.'},
 {id:'repararFaca',secao:'vida',ic:'knife',nome:'Reparar a Faca',desc:'Restaura a durabilidade da faca pra 100%.',
  custo:{titanio:1},tempo:5,local:'fabricador'},
 {id:'racao',secao:'vida',ic:'bento',nome:'Ração Energética',desc:'Receita do laboratório: fome +70, nado +18% e O₂ −30% por 150 s.',
  custo:{peixeAssado:1,fibra:1,sal:1},tempo:7,local:'fabricador',precisa:'lab:1',
  dicaBloqueio:'Analise 1 amostra no Laboratório de Amostras pra desbloquear.'},
 {id:'tanqueReserva',secao:'vida',ic:'tank',nome:'Tanque Reserva de O₂',desc:'Receita do laboratório: toque no inventário pra +45 de oxigênio na hora.',
  custo:{titanio:2,quartzo:1},tempo:7,local:'fabricador',precisa:'lab:2',
  dicaBloqueio:'Analise 2 amostras no Laboratório de Amostras pra desbloquear.'},
 {id:'construtora',secao:'equip',ic:'crane',nome:'Ferramenta Construtora (reparar)',desc:'Repare a construtora do destroço do recife pra poder construir a base.',
  custo:{cobre:1,titanio:1},unico:1,tempo:8,local:'fabricador',precisa:'construtoraQuebrada',
  dicaBloqueio:'Ache a construtora danificada no destroço da borda do recife, à direita do platô.'},
 {id:'turbina',secao:'equip',ic:'swirl',nome:'Turbina de Fluxo de Água',desc:'Fabrique e instale numa correnteza de passagem com PEGAR: +28 de energia dia e noite. Pode instalar várias, uma por correnteza — somam.',
  custo:{placaTitanio:1,cobre:2},multi:1,tempo:12,local:'fabricador',precisa:'frag:turbina',
  dicaBloqueio:'Escaneie o fragmento no destroço termal, além do abismo.'},
 {id:'transmissor',secao:'modulos',ic:'signal',nome:'Transmissor de Energia',desc:'Antena fora da base: usina termal e turbina longe rendem o dobro. Posicione com o '+icon('hammer')+' Construir (B).',
  custo:{circuito:1,cobre:1,quartzo:1},unico:1,precisaBase:1,precisa:'frag:transmissor',
  dicaBloqueio:'Escaneie o fragmento na floresta de algas gigantes.'},
 {id:'bancoBaterias',secao:'modulos',ic:'battery',nome:'Banco de Baterias da Base',desc:'Dobra a bateria da base (60 → 120) e segura os módulos a noite inteira.',
  custo:{cobre:2,quartzo:1,placaTitanio:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'doca',secao:'modulos',ic:'anchor',nome:'Doca do Mini-Submersível',desc:'Doca tipo poço lunar: estacione o mini-sub pra recarregar rápido. Posicione com o '+icon('hammer')+' Construir (B).',
  custo:{placaTitanio:2,titanio:2,circuito:1},unico:1,precisaBase:1,precisa:'frag:doca',
  dicaBloqueio:'Escaneie o fragmento na planície gramínea, no leste distante.'},
 {id:'coletor',secao:'equip',ic:'petri',nome:'Coletor de Amostras',desc:'Coletar plantas rende Amostras Biológicas pro laboratório analisar.',
  custo:{titanio:1,fibra:2,quartzo:1},unico:1,tempo:9,local:'fabricador',precisa:'frag:coletor',
  dicaBloqueio:'Escaneie o fragmento no destroço das colinas de anêmonas.'},
 {id:'biomodCalor',secao:'equip',ic:'thermo',nome:'Adaptação: Tolerância ao Calor',desc:'Biomod do laboratório: água termal quase não machuca mais.',
  custo:{cogumelo:2,prata:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:3',
  dicaBloqueio:'Analise 3 amostras no laboratório.'},
 {id:'biomodFolego',secao:'equip',ic:'lungs',nome:'Adaptação: Fôlego Maior',desc:'Biomod do laboratório: oxigênio máximo +35 permanente.',
  custo:{fibra:2,peixeBolha:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:4',
  dicaBloqueio:'Analise 4 amostras no laboratório.'},
 {id:'biomodVelocidade',secao:'equip',ic:'leg',nome:'Adaptação: Pernas de Nadador',desc:'Biomod do laboratório: nado +10% permanente.',
  custo:{fibra:3,cobre:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:5',
  dicaBloqueio:'Analise 5 amostras no laboratório.'},
 {id:'biomodDigestao',secao:'equip',ic:'meal',nome:'Adaptação: Digestão Eficiente',desc:'Biomod do laboratório: fome e sede caem 35% mais devagar.',
  custo:{coral:2,sal:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:6',
  dicaBloqueio:'Analise 6 amostras no laboratório.'},
 {id:'subVel',secao:'equip',ic:'rocket',nome:'Propulsão do Mini-Sub',desc:'Upgrade do mini-sub: bem mais rápido pra cruzar o mapa gigante.',
  custo:{nucleoEnergia:1,placaTitanio:1},unico:1,tempo:14,local:'fabricador',precisa:'frag:subVel',
  dicaBloqueio:'Escaneie o fragmento na nave caída do campo de destroços.'},
 {id:'subCarga',secao:'equip',ic:'box',nome:'Compartimento de Carga do Mini-Sub',desc:'Upgrade do mini-sub: capacidade de carga de 40 pra 62.',
  custo:{placaTitanio:2,titanio:2},unico:1,tempo:12,local:'fabricador',precisa:'frag:subCarga',
  dicaBloqueio:'Escaneie o fragmento na nave caída do campo de destroços.'}
];
/* tempo de fabricacao na fila, por secao (receita pode ter tempo proprio) */
var TEMPO_SECAO={base:16,modulos:14,equip:12,componentes:8,vida:5};
function recipeTempo(r){return r.tempo||TEMPO_SECAO[r.secao]||8}
var REFINE=[
 {id:'lingoteTitanio',nome:'Lingote de Titânio',custo:{titanio:3},tempo:14,ic:'ingot'},
 {id:'lingoteCobre',nome:'Lingote de Cobre',custo:{cobre:3},tempo:14,ic:'ingot'},
 {id:'ligaPrata',nome:'Liga de Prata',custo:{prata:2,ouro:1},tempo:22,ic:'ingot'}
];
var QUESTS=[
 {txt:'Aperte PEGAR/E nos depósitos: colete 4 Titânio e 2 Quartzo pelo recife (mochila: 24 de peso)',test:function(){return inv.titanio>=4&&inv.quartzo>=2}},
 {txt:'Pegue a Ferramenta Construtora no destroço da borda do recife (→) e repare na cápsula',test:function(){return equip.construtora}},
 {txt:'Abra Fabricar e construa o Módulo Habitat no platô de areia',test:function(){return !!base}},
 {txt:'Entre na base pela escotilha (PEGAR perto do habitat) e veja as máquinas dentro',test:function(){return interiorMode||equip.solar}},
 {txt:'Instale a Boia Solar (1 Quartzo + 2 Cobre): ela flutua na superfície com cabo até a base — pode fazer várias, somam +40 de dia cada',test:function(){return equip.solar}},
 {txt:'Perto da base, abra '+icon('hammer')+' Construir (tecla B): posicione outra Boia Solar na superfície ou uma Sala onde você quiser',test:function(){return typeof buildUsed!=='undefined'&&buildUsed}},
 {txt:'Nade pra direita, desça a encosta longa e ache o destroço',test:function(){return inv.scannerQuebrado>0||equip.scanner}},
 {txt:'Repare o Scanner no fabricador da cápsula ou da base',test:function(){return equip.scanner}},
 {txt:'Aperte PEGAR/E no fragmento do destroço e escaneie os Pés de Pato',test:function(){return scanned.pesPato}},
 {txt:'Fabrique os Pés de Pato pra liberar o dash',test:function(){return equip.pesPato}},
 {txt:'Escaneie o Refinador no destroço da encosta e instale na base',test:function(){return equip.refinador}},
 {txt:'Abra o Refinador na base, coloque 3 Titânio nos slots, funda e colete o Lingote',test:function(){return refinedCount>0}},
 {txt:'Entre na caverna luminosa e escaneie Faca, Lanterna ou Sonar',test:function(){return scanned.faca||scanned.lanterna||scanned.sonar}},
 {txt:'Continue descendo: chegue a 150 m de profundidade',test:function(){return maxDepth>=150}},
 {txt:'Fixe uma receita no Fabricar ('+icon('pushpin')+') pra rastrear ingredientes e onde achar',test:function(){return !!trackedRecipe}},
 {txt:'Cozinhe e coma um Peixe Assado pra ganhar buff de nado e O₂',test:function(){return buffEver}},
 {txt:'Despenque pro abismo e colete 1 Cristal Rubi — cuidado com o limite de pressão',test:function(){return inv.rubi>=1}},
 {txt:'Fabrique o Traje Reforçado ou o Casco do mini-sub pra aguentar a pressão do fundo',test:function(){return equip.traje||equip.casco}},
 {txt:'Escaneie e fabrique Propulsor, Traje, Mini-Sub ou Drone',test:function(){return equip.propulsor||equip.traje||equip.submersivel||equip.drone}},
 {txt:'Atravesse o abismo e explore o Bioma Termal Vulcânico (cuidado com o calor!)',test:function(){return P.x>12600}},
 {txt:'Suba pra Floresta de Algas Gigantes e as Colinas de Anêmonas no leste',test:function(){return P.x>15600}},
 {txt:'Coloque um marcador-beacon (M) num lugar importante — ele ganha nome, cor e distância no HUD',test:function(){return markers.length>0}},
 {txt:'Chegue ao Campo de Destroços e escaneie os upgrades do mini-sub',test:function(){return P.x>19800}}
];

/* ================= estado ================= */
var W=20800,H=4200,POD={x:620,y:118};
var CALM_X=2600; /* zona calma: capsula + plato da base — quase sem peixe, reposicao lenta */
var canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
var VW=0,VH=0,DPR=1;
var playing=false,modalOpen=false,soundOn=true,time=0,lastTs=0;
var qualityLeve=false,volumeLevel=0.8;
var inv={},equip={},discovered={},scanned={},questIdx=0,maxDepth=0,won=false;
Object.keys(ITEMS).forEach(function(k){inv[k]=0});
var base=null,buildMode=false,scanTarget=null,scanProgress=0,actionHeld=false;
var storage={},markers=[],bait=null,doors=[],vents=[],groups=[],dashTrail=[];
var sonarRings=[],sonarTarget=null,sonarCd=0,sonarT=0;
var refineJob=null,refinedCount=0,bioFuel=0,labJob=null,labData=0;
/* refinador com slots: stage = minérios colocados nos slots (já saíram do inventário),
   job = fundindo (inputs guardados pra cancelar e devolver), out = lingote pronto pra coletar */
var refineStage={recipe:'lingoteTitanio',inputs:{},fromStorage:{}},refineOut=null,refinePausedWarned=false;
var labStage=null,labStageFromStorage=false,labPausedWarned=false,machineId=null,machineFromCraft=false;
var machineMsg='',machineMsgCls='',invMsg='',invMsgCls='';
var prod={purificador:0,purifReady:0,canteiro:0,cantReady:[],aquario:0,aquaReady:[]};
var sub=null,inSub=false,subEnergy=100,subFace=1,subAngle=0;
var drone=null,droneMode=false,droneBattery=100;
var doorTarget=null,doorProgress=0,fxT=0;
var formations=[],guides=[],currents=[],fgDecor=[];
var craftQueue=[],trackedRecipe=null,harvest=null;
var buff={t:0,speed:1,o2:1,nome:''},buffEver=false;
var knifeDur=100,cutterBatt=100,spoilT=0,spoilWarned=false;
var dayT=0.3,daylight=1,heat=0,labUnlocks=0;
var seenRouteHint=false,seenCurrent=false,powerLostWarned=false,pressureCreak=0;
var baseBattery=50,turbinePos=null,solarPanels=[],thermalPlants=[],turbines=[],interiorMode=false,interiorX=0.1,interiorFace=1,interiorWalk=0,interiorMoving=0,interiorBlend=0;
var lastZone='',zoneToastCd=0,predWarnTarget=null,predToastCd=0,signalIdx=0,depthWarned=false;
var P={x:POD.x+185,y:215,vx:0,vy:0,angle:0,face:1,o2:100,o2max:100,vida:100,fome:82,sede:78,
       dashCd:0,dashT:0,hurtT:0,kick:0,collectT:0,scanT:0,turnT:0,trailT:0,kickBubble:0};
var cam={x:0,y:0},shake=0,hurtFlash=0,collectCd=0,knifeCd=0,warnCd=0;
var nodes=[],critters=[],rocks=[],decor=[],particles=[],bubbles=[],fragments=[],wrecks=[];
var keys={},joyVec={x:0,y:0,active:false};
var seed=7;
function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
function rr(a,b){return a+rnd()*(b-a)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function smooth(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
/* fundo do mar: recife raso e arenoso -> encosta -> terraço/caverna -> descida -> queda pro abismo */
var FLOOR_PTS=[[0,468],[2600,492],[3400,770],[4400,1230],[5400,1460],[6600,1630],[7600,1910],
[8600,2490],[9500,2860],[10200,3610],[12400,3670],[13800,3560],[15200,3220],[16400,2280],
[17600,1620],[18800,1240],[19800,1120],[20800,1240]];
function floorY(x){
  x=clamp(x,0,W);
  for(var i=0;i<FLOOR_PTS.length-1;i++){
    var a=FLOOR_PTS[i],b=FLOOR_PTS[i+1];
    if(x<=b[0]){
      var t=(x-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);
      var y=a[1]+(b[1]-a[1])*t+Math.sin(x*0.011)*10+Math.sin(x*0.004+2)*14;
      /* grande plato arenoso e plano da base no recife */
      var pf=smooth(420,980,x)*(1-smooth(2380,2920,x));
      y=y*(1-pf)+480*pf;
      /* terraco plano sob o arco da encosta: caminho nivelado pelo vao */
      var af=smooth(2780,3050,x)*(1-smooth(3450,3720,x));
      y=y*(1-af)+705*af;
      /* terraco plano da caverna, comecando antes da boca em arco */
      var cf=smooth(5150,5450,x)*(1-smooth(6920,7380,x));
      y=y*(1-cf)+1565*cf;
      return y;
    }
  }
  return FLOOR_PTS[FLOOR_PTS.length-1][1];
}
function depthOf(y){return Math.max(0,Math.round(300*Math.pow(clamp((y-90)/3630,0,1),1.15)))}
function zoneOf(x,d){
  if(x<2600)return 'Recife de Corais';
  if(x<4300)return 'Jardins de Coral e Anêmonas';
  if(x<5450)return 'Encosta Rochosa';
  if(x<7000)return 'Caverna de Cristal';
  if(x<9050)return 'Cânion Profundo';
  if(x<10300)return 'Borda do Abismo';
  if(x<12400)return 'Abismo Bioluminescente';
  if(x<15200)return 'Bioma Termal Vulcânico';
  if(x<17200)return 'Floresta de Algas Gigantes';
  if(x<18800)return 'Colinas de Anêmonas';
  if(x<19800)return 'Planície Gramínea';
  return 'Campo de Destroços';
}
function currentAt(x){return Math.sin(time*0.38+x*0.0016)*0.6+Math.sin(time*0.13+x*0.0004)*0.4}

/* ================= sprites ================= */
function loadImg(src){var i=new Image();i.src=src;return i}
var SPR={
  recife:loadImg('assets/recife.webp'),encosta:loadImg('assets/encosta.webp'),
  abismo:loadImg('assets/abismo.webp'),termal:loadImg('assets/termal.webp'),
  algas:loadImg('assets/algas.webp'),anemonas:loadImg('assets/anemonas.webp'),
  interior:loadImg('assets/interior.webp'),
  capsula:loadImg('assets/capsula.webp'),base:loadImg('assets/base.webp'),
  destrocoGrande:loadImg('assets/destroco-grande.webp'),
  destrocoPequeno:loadImg('assets/destroco-pequeno.webp'),
  rocha:loadImg('assets/rocha.webp'),kelp:loadImg('assets/kelp.webp'),
  anemona:loadImg('assets/anemona.webp'),coral:loadImg('assets/coral.webp'),
  cristalCiano:loadImg('assets/cristal-ciano.webp'),
  cristalRoxo:loadImg('assets/cristal-roxo.webp'),
  cogumelo:loadImg('assets/cogumelo.webp'),minerio:loadImg('assets/minerio.webp'),
  peixeBolha:loadImg('assets/peixe-bolha.webp'),
  peixeLanterna:loadImg('assets/peixe-lanterna.webp'),
  arraia:loadImg('assets/arraia.webp'),medusa:loadImg('assets/medusa.webp'),
  tubarao:loadImg('assets/tubarao.webp'),serpente:loadImg('assets/serpente.webp'),
  caranguejo:loadImg('assets/caranguejo.webp'),
  moduloHabitat:loadImg('assets/modulo-habitat.webp'),
  painelSolar:loadImg('assets/painel-solar.webp'),
  fabricadorBase:loadImg('assets/fabricador-base.webp'),
  refinador:loadImg('assets/refinador.webp'),
  purificador:loadImg('assets/purificador.webp'),
  canteiro:loadImg('assets/canteiro.webp'),
  armario:loadImg('assets/armario.webp'),
  sonar:loadImg('assets/sonar.webp'),
  suporteVida:loadImg('assets/suporte-vida.webp'),
  miniSub:loadImg('assets/mini-sub.webp'),
  geradorTermal:loadImg('assets/gerador-termal.webp'),
  biorreator:loadImg('assets/biorreator.webp'),
  aquario:loadImg('assets/aquario.webp'),
  laboratorio:loadImg('assets/laboratorio.webp'),
  isca:loadImg('assets/isca.webp'),
  marcador:loadImg('assets/marcador.webp'),
  recarga:loadImg('assets/recarga.webp'),
  drone:loadImg('assets/drone.webp'),
  depositoTeal:loadImg('assets/deposito-teal.webp'),
  depositoRoxo:loadImg('assets/deposito-roxo.webp'),
  depositoCobre:loadImg('assets/deposito-cobre.webp'),
  depositoPrata:loadImg('assets/deposito-prata.webp'),
  depositoOuro:loadImg('assets/deposito-ouro.webp'),
  depositoQuartzo:loadImg('assets/deposito-quartzo.webp'),
  chamineTermal:loadImg('assets/chamine-termal.webp'),
  vermesTubo:loadImg('assets/vermes-tubo.webp'),
  estalactite:loadImg('assets/estalactite.webp'),
  gramaMarinha:loadImg('assets/grama-marinha.webp'),
  conchas:loadImg('assets/conchas.webp'),
  detritos:loadImg('assets/detritos.webp'),
  coralCerebro:loadImg('assets/coral-cerebro.webp'),
  clusterAnemona:loadImg('assets/cluster-anemona.webp'),
  esponjasTubo:loadImg('assets/esponjas-tubo.webp'),
  peixeVeuSpr:loadImg('assets/peixe-veu-spr.webp'),
  peixeCoralSpr:loadImg('assets/peixe-coral-spr.webp'),
  baiacuSpr:loadImg('assets/baiacu-spr.webp'),
  sardinhaSpr:loadImg('assets/sardinha-spr.webp'),
  peixeBrasaSpr:loadImg('assets/peixe-brasa-spr.webp'),
  enguiaSpr:loadImg('assets/enguia-spr.webp'),
  eremitaSpr:loadImg('assets/eremita-spr.webp'),
  cavaloSpr:loadImg('assets/cavalo-spr.webp'),
  arraiaAreiaSpr:loadImg('assets/arraia-areia-spr.webp'),
  fragmentoObj:loadImg('assets/fragmento-obj.webp'),
  portaSelada:loadImg('assets/porta-selada.webp'),
  turbinaSpr:loadImg('assets/turbina-spr.webp'),
  transmissorSpr:loadImg('assets/transmissor-spr.webp'),
  docaSpr:loadImg('assets/doca-spr.webp'),
  helice:loadImg('assets/helice.webp'),
  ancora:loadImg('assets/ancora.webp'),
  arcoPedra:loadImg('assets/arco-pedra.webp'),
  salienciaPedra:loadImg('assets/saliencia-pedra.webp'),
  tunelPedra:loadImg('assets/tunel-pedra.webp'),
  salaHabitat:loadImg('assets/sala-habitat.webp'),
  corredor:loadImg('assets/corredor.webp'),
  cupula:loadImg('assets/cupula.webp'),
  escadaVertical:loadImg('assets/escada-vertical.webp'),
  fundacao:loadImg('assets/fundacao.webp'),
  janelaRedonda:loadImg('assets/janela-redonda.webp'),
  docaLua:loadImg('assets/doca-lua.webp'),
  antepara:loadImg('assets/antepara.webp'),
  reforco:loadImg('assets/reforco.webp'),
  caixaPreta:loadImg('assets/caixa-preta.webp'),
  plataformaBase:loadImg('assets/plataforma-base.webp'),
  pilarPedra:loadImg('assets/pilar-pedra.webp'),
  monteAreia:loadImg('assets/monte-areia.webp'),
  caixaSuprimentos:loadImg('assets/caixa-suprimentos.webp'),
  boia:loadImg('assets/boia.webp'),
  boiaSolar:loadImg('assets/boia-solar.webp')
};
/* modulos da base alinhados ao lado do habitat, sobre o plato */
var MODULES=[
 {id:'purificador',off:-792,w:212,nome:'Purificador de Água'},
 {id:'solar',off:-562,w:250,spr:'boiaSolar',nome:'Boia Solar'},
 {id:'suporteVida',off:-322,w:222,nome:'Gerador de Oxigênio'},
 {id:'base',off:0,w:392,spr:'moduloHabitat',nome:'Módulo Habitat'},
 {id:'armario',off:302,w:172,nome:'Armário'},
 {id:'fabricadorBase',off:522,w:232,nome:'Fabricador da Base'},
 {id:'refinador',off:742,w:228,nome:'Refinador de Metais'},
 {id:'canteiro',off:962,w:232,nome:'Canteiro de Algas'},
 {id:'biorreator',off:1162,w:202,nome:'Biorreator'},
 {id:'aquario',off:1372,w:248,nome:'Aquário / Incubadora'},
 {id:'laboratorio',off:1602,w:238,nome:'Laboratório de Amostras'},
 {id:'recarga',off:1812,w:202,nome:'Estação de Recarga'},
 {id:'sonar',off:2002,w:212,nome:'Sonar da Base'},
 {id:'doca',off:2242,w:270,nome:'Doca do Mini-Sub'},
 {id:'transmissor',off:-1042,w:170,nome:'Transmissor de Energia'},
 {id:'bancoBaterias',off:-1242,w:190,nome:'Banco de Baterias'}
];
function moduleDef(id){for(var i=0;i<MODULES.length;i++)if(MODULES[i].id===id)return MODULES[i];return null}
function modulePos(id){
  if(!base)return null;var m=moduleDef(id);if(!m)return null;
  if(id==='solar'){
    var bp=solarPanels[0];
    if(!bp)return null;
    return {x:base.x+bp.off,y:96,floor:96,w:m.w,def:m};
  }
  if(typeof extPos!=='undefined'&&extPos[id]){
    var ex=base.x+extPos[id].off,ey=floorY(ex)-(extPos[id].row?252:0);
    return {x:ex,y:ey-m.w*0.42,floor:ey,w:m.w,def:m};
  }
  if(typeof intPos!=='undefined'&&intPos[id]!==undefined){
    var ix=base.x+(intPos[id]-(totalSlots()-1)/2)*170;
    return {x:ix,y:floorY(base.x)-120,floor:floorY(base.x),w:m.w,def:m};
  }
  var x=base.x+m.off;return {x:x,y:floorY(x)-m.w*0.42,floor:floorY(x),w:m.w,def:m};
}
/* Energia sem trabalho: boias solares na superficie somam (+40 de dia cada,
   zero a noite), termal/turbina idem por fonte/correnteza, bateria generosa
   segura a noite e nada desliga por qualquer coisa. */
function solarCount(){return solarPanels.length}
function thermalCount(){return thermalPlants.length}
function turbineCount(){return turbines.length}
function genCount(id){
  return id==='solar'?solarCount():id==='geradorTermal'?thermalCount():
    id==='turbina'?turbineCount():0;
}
function syncGen(){
  equip.solar=solarPanels.length;
  equip.geradorTermal=thermalPlants.length;
  equip.turbina=turbines.length;
}
function solarEach(){return Math.round(40*clamp((daylight-0.12)/0.88,0,1))}
function batteryCap(){return equip.bancoBaterias?120:60}
function powerGenRaw(){
  var distante=equip.transmissor?1:0.53;
  return solarCount()*solarEach()+
    Math.round(thermalCount()*60*distante)+
    Math.round(turbineCount()*28*distante)+(bioFuel>0?35:0);
}
function powerSummary(){
  return 'gera '+powerGenRaw()+' · usa '+powerUse()+' · bateria '+
    Math.round(baseBattery)+'/'+batteryCap()+' · '+solarCount()+
    ' boia(s) solar(es) (+'+(solarCount()*40)+' de dia)';
}
function powerAdvice(){
  if(!base)return '';
  var raw=powerGenRaw(),use=powerUse();
  if(modulesOff().length||(raw<use&&baseBattery<30))
    return 'Energia curta: construa outra Boia Solar no Construir (B) — cada uma soma +40 de dia (você tem '+solarCount()+').';
  if(raw<use)
    return 'Gerando menos que o consumo agora (noite): a bateria segura ('+
      Math.round(baseBattery)+'/'+batteryCap()+'). Outra Boia Solar dá folga de dia.';
  return '';
}
function powerGen(){
  var raw=powerGenRaw();
  /* banco de baterias cobre o deficit enquanto tiver carga */
  if(base&&baseBattery>1&&raw<powerUse())return powerUse();
  return raw;
}
var MODULE_USE={suporteVida:10,fabricadorBase:5,refinador:15,canteiro:5,purificador:10,
  sonar:10,aquario:10,laboratorio:10,recarga:10,biorreator:5,doca:5};
var MODULE_PRIORITY=['suporteVida','fabricadorBase','refinador','canteiro','purificador',
  'sonar','aquario','laboratorio','recarga','biorreator','doca'];
function modulePowered(id){
  if(!equip[id])return false;
  var gen=powerGen();
  for(var i=0;i<MODULE_PRIORITY.length;i++){
    var m=MODULE_PRIORITY[i];
    if(!equip[m])continue;
    if(gen>=MODULE_USE[m]){if(m===id)return true;gen-=MODULE_USE[m]}
    else if(m===id)return false;
  }
  return false;
}
function modulesOff(){
  return MODULE_PRIORITY.filter(function(m){return equip[m]&&!modulePowered(m)});
}
function powerUse(){
  var u=0;
  if(equip.fabricadorBase)u+=5;if(equip.refinador)u+=15;if(equip.purificador)u+=10;
  if(equip.canteiro)u+=5;if(equip.sonar)u+=10;if(equip.suporteVida)u+=10;
  if(equip.aquario)u+=10;if(equip.laboratorio)u+=10;if(equip.recarga)u+=10;
  if(equip.biorreator)u+=5;
  if(equip.doca)u+=5;
  return u;
}
function powerFactor(){
  var g=powerGen(),u=powerUse();
  if(g<=0)return 0;
  return g>=u?1:Math.max(0.35,g/Math.max(1,u));
}
var DIVER={
  nado:[loadImg('assets/mergulhador-nado1.webp'),
        loadImg('assets/mergulhador-nado2.webp'),
        loadImg('assets/mergulhador-nado3.webp')],
  idle:loadImg('assets/idle.webp'),
  dash:loadImg('assets/dash.webp'),
  coletar:loadImg('assets/coletar.webp'),
  scanner:loadImg('assets/scanner.webp'),
  dano:loadImg('assets/dano.webp'),
  subir:loadImg('assets/subir.webp'),
  emPe:loadImg('assets/em-pe.webp'),
  andando:loadImg('assets/andando.webp'),
  andar:[1,2,3,4,5,6,7,8].map(function(i){
    return loadImg('assets/mergulhador-andar-'+i+'.webp')})
};
/* versões tingidas do minério pra cada metal */
var tintCache={};
function tinted(img,cor){
  var key=img.src+cor;
  if(tintCache[key])return tintCache[key];
  if(!img.complete||!img.naturalWidth)return img;
  var c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  var g=c.getContext('2d');g.drawImage(img,0,0);
  g.globalCompositeOperation='multiply';g.fillStyle=cor;g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);
  tintCache[key]=c;return c;
}
/* silhueta pre-renderizada (cor chapada + leve desfoque) pra camadas
   intermediarias e primeiro plano sem custo por frame */
var silCache={};
function silhouette(img,cor){
  if(!img||!(img.naturalWidth||img.width))return img;
  var key=(img.src||'c')+cor;
  if(silCache[key])return silCache[key];
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  var sc=Math.min(1,300/iw);
  var c=document.createElement('canvas');
  c.width=Math.max(2,Math.round(iw*sc));c.height=Math.max(2,Math.round(ih*sc));
  var g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
  g.globalCompositeOperation='source-in';g.fillStyle=cor;g.fillRect(0,0,c.width,c.height);
  var c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;
  var g2=c2.getContext('2d');
  try{g2.filter='blur(2.5px)'}catch(e){}
  g2.drawImage(c,0,0);
  silCache[key]=c2;return c2;
}
/* fundo com bordas laterais em degradê: emenda sem espelhar landmarks */
var featherCache={};
function featheredBg(img){
  if(!img.complete||!img.naturalWidth)return null;
  if(featherCache[img.src])return featherCache[img.src];
  var c=document.createElement('canvas');
  c.width=img.naturalWidth;c.height=img.naturalHeight;
  var g=c.getContext('2d');g.drawImage(img,0,0);
  g.globalCompositeOperation='destination-out';
  var fw=c.width*0.16;
  var gl=g.createLinearGradient(0,0,fw,0);
  gl.addColorStop(0,'rgba(0,0,0,1)');gl.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gl;g.fillRect(0,0,fw,c.height);
  var gr=g.createLinearGradient(c.width-fw,0,c.width,0);
  gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');
  g.fillStyle=gr;g.fillRect(c.width-fw,0,fw,c.height);
  /* faixa inferior pintada some na neblina: nao vira um segundo chao */
  var gb=g.createLinearGradient(0,c.height*0.62,0,c.height);
  gb.addColorStop(0,'rgba(0,0,0,0)');gb.addColorStop(1,'rgba(0,0,0,0.92)');
  g.fillStyle=gb;g.fillRect(0,c.height*0.62,c.width,c.height*0.38);
  featherCache[img.src]=c;return c;
}
function drawSprite(img,x,y,w,flip,rot,alpha){
  if(!img||!(img.naturalWidth||img.width))return;
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  var h=w*ih/iw;
  ctx.save();ctx.translate(x,y);
  if(rot)ctx.rotate(rot);
  if(flip)ctx.scale(-1,1);
  if(alpha!==undefined)ctx.globalAlpha=alpha;
  ctx.drawImage(img,-w/2,-h/2,w,h);
  ctx.restore();
  return h;
}
