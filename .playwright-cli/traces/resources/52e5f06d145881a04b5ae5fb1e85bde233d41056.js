(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,930260,262710,e=>{"use strict";var r=e.i(857727),t=e.i(948148),i=e.i(322013);let s=(0,i.default)("div",{target:"e1v33z580"})("display:flex;flex-direction:row;align-items:center;justify-content:center;gap:6px;width:100%;padding:16px 16px;background:#e8760a;flex-shrink:0;"),a=(0,i.default)("div",{target:"e1v33z581"})("display:flex;align-items:center;justify-content:center;flex-shrink:0;svg{width:16px;height:16px;color:#ffffff;}"),o=(0,i.default)("span",{target:"e1v33z582"})("font-size:13px;font-weight:400;line-height:18px;color:#ffffff;white-space:normal;text-align:center;");e.s(["default",0,({message:e})=>{let i=(0,t.useTranslations)();return(0,r.jsxs)(s,{children:[(0,r.jsx)(a,{children:(0,r.jsxs)("svg",{viewBox:"0 0 16 16",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[(0,r.jsx)("circle",{cx:"8",cy:"8",r:"7",stroke:"currentColor",strokeWidth:"1.2"}),(0,r.jsx)("path",{d:"M8 7.5v4",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round"}),(0,r.jsx)("circle",{cx:"8",cy:"5.25",r:"0.75",fill:"currentColor"})]})}),(0,r.jsx)(o,{children:e??i("sandbox.banner.description")})]})}],262710),e.s([],930260)},612271,e=>{"use strict";var r=e.i(14021);e.s(["ChevronIcon",()=>r.default])},618208,e=>{"use strict";var r=e.i(50937);e.s(["ExpandMoreIcon",()=>r.default])},877643,e=>{"use strict";var r,t,i,s=e.i(948203),a=e.i(204249),o=e.i(627472);function n(e,r){if(void 0===e.inserted[r.name])return e.insert("",r,e.sheet,!0)}function c(e,r,t){var i=[],s=(0,o.getRegisteredStyles)(e,i,t);return i.length<2?t:s+r(i)}var l=function e(r){for(var t="",i=0;i<r.length;i++){var s=r[i];if(null!=s){var a=void 0;switch(typeof s){case"boolean":break;case"object":if(Array.isArray(s))a=e(s);else for(var o in a="",s)s[o]&&o&&(a&&(a+=" "),a+=o);break;default:a=s}a&&(t&&(t+=" "),t+=a)}}return t},d=(r={key:"css"},(t=(0,s.default)(r)).sheet.speedy=function(e){this.isSpeedy=e},t.compat=!0,{css:i=function(){for(var e=arguments.length,r=Array(e),i=0;i<e;i++)r[i]=arguments[i];var s=(0,a.serializeStyles)(r,t.registered,void 0);return(0,o.insertStyles)(t,s,!1),t.key+"-"+s.name},cx:function(){for(var e=arguments.length,r=Array(e),s=0;s<e;s++)r[s]=arguments[s];return c(t.registered,i,l(r))},injectGlobal:function(){for(var e=arguments.length,r=Array(e),i=0;i<e;i++)r[i]=arguments[i];var s=(0,a.serializeStyles)(r,t.registered);n(t,s)},keyframes:function(){for(var e=arguments.length,r=Array(e),i=0;i<e;i++)r[i]=arguments[i];var s=(0,a.serializeStyles)(r,t.registered),o="animation-"+s.name;return n(t,{name:s.name,styles:"@keyframes "+o+"{"+s.styles+"}"}),o},hydrate:function(e){e.forEach(function(e){t.inserted[e]=!0})},flush:function(){t.registered={},t.inserted={},t.sheet.flush()},sheet:t.sheet,cache:t,getRegisteredStyles:o.getRegisteredStyles.bind(null,t.registered),merge:c.bind(null,t.registered,i)}),u=(d.flush,d.hydrate,d.cx,d.merge,d.getRegisteredStyles,d.injectGlobal,d.keyframes,d.css);d.sheet,d.cache,e.s(["css",0,u],877643)},846646,e=>{"use strict";var r=e.i(198171);e.s(["SettingsIcon",()=>r.default])},834562,e=>{"use strict";var r=e.i(857727),t=e.i(322013),i=e.i(522016),s=e.i(193883);e.i(732832);var a=e.i(566874);let o=(0,t.default)("div",{target:"e1rz6s8k0"})("display:flex;align-items:center;justify-content:center;svg{color:inherit;}img,svg{max-height:",({size:e})=>e,"px;max-width:",({size:e})=>e,"px;}"),n=(0,t.default)(i.default,{shouldForwardProp:a.shouldForwardProp,target:"e1rz6s8k1"})("all:unset;display:flex;flex-direction:row;justify-content:center;align-items:center;cursor:",({disabled:e})=>e?"not-allowed":"pointer",";transition:color,background-color ",s.TRANSITIONS.NORMAL," ease;column-gap:8px;",({theme:e})=>e.typography.textMMedium,"  pointer-events:",({disabled:e})=>e?"none":"auto",";opacity:",({disabled:e})=>e?.5:1,";",({$variant:e,theme:r})=>((e,r)=>{switch(e){case"primary":return`
  box-sizing: border-box;
  min-height: 40px;
  max-height: 40px;
  padding-inline: 16px;
  border-radius: ${r.radii.s};
  background-color: ${r.colors.BACKGROUND_BRAND};
  color: ${r.colors.CONTENT_PRIMARY_INVERSE};

  &:hover {
    background-color: ${r.colors.BACKGROUND_BRAND_HOVER};
  }

  &:active {
    background-color: ${r.colors.BACKGROUND_BRAND_PRESSED};
  }
`;case"secondary":return`
  box-sizing: border-box;
  min-height: 40px;
  max-height: 40px;
  padding-inline: 16px;
  border-radius: ${r.radii.s};
  background-color: ${r.colors.BACKGROUND_PRIMARY};
  border: 1px solid ${r.colors.BORDER_SECONDARY};
  color: ${r.colors.CONTENT_SECONDARY};

  &:hover {
    background-color: ${r.colors.BACKGROUND_HOVER};
  }

  &:active {
    background-color: ${r.colors.BACKGROUND_PRESSED};
  }
`;default:return`
  height: 100%;
  min-height: 24px;
  max-height: 24px;
  width: max-content;
  background-color: transparent;
  color: ${r.colors.CONTENT_LINK};

  &:hover {
    color: ${r.colors.CONTENT_LINK_HOVER};
  }

  &:active {
    color: ${r.colors.CONTENT_LINK_PRESSED};
  }
`}})(e,r));e.s(["default",0,e=>{let{variant:t="link",leftSlot:i,rightSlot:s,children:a,disabled:c=!1,className:l,iconSize:d=20,...u}=e;return(0,r.jsxs)(n,{disabled:c,$variant:t,css:l,...u,children:[i&&(0,r.jsx)(o,{size:d,children:i}),a,s&&(0,r.jsx)(o,{size:d,children:s})]})}],834562)},578312,e=>{"use strict";var r=e.i(381634);e.s(["CheckInCircleIcon",()=>r.default])},649474,e=>{"use strict";e.s(["getFirstLetter",0,e=>e?e.trim().charAt(0).toUpperCase():""])},300036,e=>{"use strict";var r=e.i(857727),t=e.i(657688);e.i(732832);var i=e.i(649474),s=e.i(322013);let a=(0,s.default)("div",{target:"e4cbuhz0"})("display:flex;column-gap:12px;flex-direction:row;align-items:center;"),o=(0,s.default)("div",{target:"e4cbuhz1"})(({theme:e,size:r})=>((e,r)=>{switch(e){case"small":return{...r.typography.textMMedium,borderRadius:r.radii.xs,height:"32px",minWidth:"32px"};case"medium":return{...r.typography.textLMedium,borderRadius:r.radii.s,height:"40px",minWidth:"40px"};case"large":return{...r.typography.textLMedium,borderRadius:r.radii.s,height:"48px",minWidth:"48px"};default:return{}}})(r,e),";display:flex;align-items:center;justify-content:center;background-color:",({theme:e})=>e.colors.BACKGROUND_INFO_SUBTLE,";padding-block:12px;color:",({theme:e})=>e.colors.CONTENT_INFO,";text-transform:capitalize;aspect-ratio:1;overflow:hidden;"),n=(0,s.default)("div",{target:"e4cbuhz2"})(({theme:e})=>e.typography.textLMedium,";color:",({theme:e})=>e.colors.CONTENT_SECONDARY,";overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;"),c=e=>{switch(e){case"small":return 32;case"medium":return 40;case"large":return 48;default:return e}};e.s(["default",0,e=>{let{src:s,name:l,showName:d,size:u="large"}=e,h=(0,i.getFirstLetter)(l);return(0,r.jsxs)(a,{children:[(0,r.jsx)(o,{size:u,children:s?(0,r.jsx)(t.default,{src:s,width:c(u),height:c(u),sizes:`${c(u)}px`,alt:"Avatar"}):(0,r.jsx)(r.Fragment,{children:h})}),d&&(0,r.jsx)(n,{children:l})]})}],300036)},716361,e=>{"use strict";var r=e.i(318603);e.s(["RetryIcon",()=>r.default])},56603,526349,e=>{"use strict";var r=e.i(590034);e.s(["OrdersIcon",()=>r.default],56603);var t=e.i(858256);e.s(["SourceIcon",()=>t.default],526349)},891019,e=>{"use strict";var r=e.i(989547);e.s(["SubscriptionsIcon",()=>r.default])},561981,e=>{"use strict";var r=e.i(927113);e.s(["MethodsIcon",()=>r.default])},632581,969747,556857,417872,e=>{"use strict";var r=e.i(376448);e.s(["CustomersIcon",()=>r.default],632581);var t=e.i(349164);e.s(["DashboardIcon",()=>t.default],969747);var i=e.i(78303);e.s(["ProductsIcon",()=>i.default],556857);var s=e.i(735089);e.s(["UserIcon",()=>s.default],417872)},777155,e=>{"use strict";var r=e.i(272860);e.s(["PasskeyIcon",()=>r.default])},818305,e=>{"use strict";var r=e.i(39929);e.s(["SubscriptionTemplatesIcon",()=>r.default])},524256,e=>{"use strict";var r=e.i(22300);e.s(["DashboardFilledIcon",()=>r.default])},589769,e=>{"use strict";var r=e.i(971339);e.s(["OrdersFilledIcon",()=>r.default])},507217,e=>{"use strict";var r=e.i(13131);e.s(["UserFilledIcon",()=>r.default])},637191,e=>{"use strict";var r=e.i(490687);e.s(["PermissionIcon",()=>r.default])},546955,e=>{"use strict";e.i(380580),e.i(515403),e.i(823703),e.s([],546955)},427940,e=>{e.v(r=>Promise.all(["static/chunks/0djd7313u~7u7.js","static/chunks/0rhpo8yftxde1.js"].map(r=>e.l(r))).then(()=>r(81814)))}]);