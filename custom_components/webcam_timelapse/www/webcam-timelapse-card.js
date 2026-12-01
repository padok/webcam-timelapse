/*! Webcam Timelapse Card — bundled by Rolldown. Edit sources in src/, then `npm run build`. */
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=/* @__PURE__ */ new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:m}=Object,h=globalThis,g=h.trustedTypes,_=g?g.emptyScript:``,v=h.reactiveElementPolyfillSupport,y=(e,t)=>e,b={toAttribute(e,t){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
switch(t){case Boolean:e=e?_:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},x=(e,t)=>!l(e,t),ee={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:x};Symbol.metadata??=Symbol(`metadata`),h.litPropertyMetadata??=/* @__PURE__ */ new WeakMap;var S=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ee){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ee}static _$Ei(){if(this.hasOwnProperty(y(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(y(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(y(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=/* @__PURE__ */ new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=/* @__PURE__ */ new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=/* @__PURE__ */ new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=/* @__PURE__ */ new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?b:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?b:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??x)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=/* @__PURE__ */ new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=/* @__PURE__ */ new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=/* @__PURE__ */ new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};S.elementStyles=[],S.shadowRootOptions={mode:`open`},S[y(`elementProperties`)]=/* @__PURE__ */ new Map,S[y(`finalized`)]=/* @__PURE__ */ new Map,v?.({ReactiveElement:S}),(h.reactiveElementVersions??=[]).push(`2.1.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var te=globalThis,ne=e=>e,C=te.trustedTypes,w=C?C.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,re=`$lit$`,T=`lit$${Math.random().toFixed(9).slice(2)}$`,ie=`?`+T,ae=`<${ie}>`,E=document,D=()=>E.createComment(``),O=e=>e===null||typeof e!=`object`&&typeof e!=`function`,oe=Array.isArray,se=e=>oe(e)||typeof e?.[Symbol.iterator]==`function`,ce=`[ 	
\f\r]`,k=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,le=/-->/g,ue=/>/g,A=RegExp(`>|${ce}(?:([^\\s"'>=/]+)(${ce}*=${ce}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),de=/'/g,fe=/"/g,pe=/^(?:script|style|textarea|title)$/i,me=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),j=me(1),he=me(2),M=Symbol.for(`lit-noChange`),N=Symbol.for(`lit-nothing`),ge=/* @__PURE__ */ new WeakMap,P=E.createTreeWalker(E,129);function _e(e,t){if(!oe(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return w===void 0?t:w.createHTML(t)}var ve=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=k;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===k?c[1]===`!--`?o=le:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=A):(pe.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=A):o=ue:o===A?c[0]===`>`?(o=i??k,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?A:c[3]===`"`?fe:de):o===fe||o===de?o=A:o===le||o===ue?o=k:(o=A,i=void 0);let d=o===A&&e[t+1].startsWith(`/>`)?` `:``;a+=o===k?n+ae:l>=0?(r.push(s),n.slice(0,l)+re+n.slice(l)+T+d):n+T+(l===-2?t:d)}return[_e(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},ye=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=ve(t,n);if(this.el=e.createElement(l,r),P.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=P.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(re)){let t=u[o++],n=i.getAttribute(e).split(T),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Ce:r[1]===`?`?we:r[1]===`@`?Te:Se}),i.removeAttribute(e)}else e.startsWith(T)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(pe.test(i.tagName)){let e=i.textContent.split(T),t=e.length-1;if(t>0){i.textContent=C?C.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],D()),P.nextNode(),c.push({type:2,index:++a});i.append(e[t],D())}}}else if(i.nodeType===8){if(i.data===ie)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(T,e+1))!==-1;)c.push({type:7,index:a}),e+=T.length-1}}a++}}static createElement(e,t){let n=E.createElement(`template`);return n.innerHTML=e,n}};function F(e,t,n=e,r){if(t===M)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=O(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=F(e,i._$AS(e,t.values),i,r)),t}var be=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??E).importNode(t,!0);P.currentNode=r;let i=P.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new xe(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Ee(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=P.nextNode(),a++)}return P.currentNode=E,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},xe=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=N,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=F(this,e,t),O(e)?e===N||e==null||e===``?(this._$AH!==N&&this._$AR(),this._$AH=N):e!==this._$AH&&e!==M&&this._(e):e._$litType$===void 0?e.nodeType===void 0?se(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==N&&O(this._$AH)?this._$AA.nextSibling.data=e:this.T(E.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=ye.createElement(_e(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new be(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=ge.get(e.strings);return t===void 0&&ge.set(e.strings,t=new ye(e)),t}k(t){oe(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(D()),this.O(D()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ne(e).nextSibling;ne(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Se=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=N,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(/* @__PURE__ */ new String),this.strings=n):this._$AH=N}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=F(this,e,t,0),a=!O(e)||e!==this._$AH&&e!==M,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=F(this,r[n+o],t,o),s===M&&(s=this._$AH[o]),a||=!O(s)||s!==this._$AH[o],s===N?e=N:e!==N&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===N?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Ce=class extends Se{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===N?void 0:e}},we=class extends Se{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==N)}},Te=class extends Se{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=F(this,e,t,0)??N)===M)return;let n=this._$AH,r=e===N&&n!==N||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==N&&(n===N||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ee=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){F(this,e)}},De=te.litHtmlPolyfillSupport;De?.(ye,xe),(te.litHtmlVersions??=[]).push(`3.3.3`);var Oe=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new xe(t.insertBefore(D(),e),e,void 0,n??{})}return i._$AI(e),i},ke=globalThis,I=class extends S{constructor(){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Oe(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return M}};I._$litElement$=!0,I.finalized=!0,ke.litElementHydrateSupport?.({LitElement:I});var Ae=ke.litElementPolyfillSupport;Ae?.({LitElement:I}),(ke.litElementVersions??=[]).push(`4.2.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var je=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})},Me={attribute:!0,type:String,converter:b,reflect:!1,hasChanged:x},Ne=(e=Me,t,n)=>{
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=/* @__PURE__ */ new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function L(e){return(t,n)=>typeof n==`object`?Ne(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/function R(e){return L({...e,state:!0,attribute:!1})}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var Pe=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/function Fe(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return Pe(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return Pe(n,r,{get(){return a(this)}})}}var Ie=o`
  :host {
    --wtl-accent: var(--primary-color, #03a9f4);
    --wtl-surface: var(--card-background-color, #fff);
    --wtl-text: var(--primary-text-color, #212121);
    --wtl-muted: var(--secondary-text-color, #727272);
    --wtl-divider: var(--divider-color, #e0e0e0);
    --wtl-gap: var(--error-color, #db4437);
    --wtl-radius: var(--ha-card-border-radius, 12px);
    /* Frames are ~4:3; reserving the box up front stops the card from
       jumping when the first image decodes. */
    --wtl-aspect: 4 / 3;

    display: block;
    container-type: inline-size;
    /* Named, because .stage is a container too (for the crop's cq
       units): an unnamed @container query from inside the stage would
       measure the stage instead of the card. */
    container-name: wtl-card;
  }

  /* Fill the grid cell the dashboard gave us.
     A sections view puts a fixed pixel height on the cell WRAPPER whenever
     the card's rows are numeric -- which a user also causes by dragging the
     row handle, since a stored grid_options overrides what getGridOptions()
     returns -- and styles nothing inside that wrapper.
     The host is display: block, so IT is the containing block for ha-card,
     and a percentage height against a containing block whose own height is
     auto computes to auto. The two declarations therefore only work as a
     pair: without the host's, ha-card sizes to its content, overflows a cell
     too short for it, and is painted over the card underneath.
     Gated on the layout HA sets on the card ("grid" in a sections view and
     its edit dialog, "panel" in a panel view), the way Mushroom and HA's tile
     card gate it. The add-card picker sets none and centres each preview in
     a tile as tall as the tallest preview in its row; an ungated 100%
     resolves against that tile and stretches the card down to it. */
  :host([layout="grid"]),
  :host([layout="panel"]) {
    block-size: 100%;
  }
  :host([layout="grid"]) ha-card,
  :host([layout="panel"]) ha-card {
    block-size: 100%;
  }

  /* A fixed-height cell (ha-card.fixed-height, set by the card from
     _fixedHeight): the card becomes a column and its parts give way in a
     fixed order. The picture is the one thing that has to stay whole, so
     the stage shrinks last, the timeline never, and the export panel
     first -- down to a floor, after which it is the card's one scroller.
     Nothing here touches auto height: on a masonry view or in the picker
     the card still takes its natural height. */
  ha-card.fixed-height {
    display: flex;
    flex-direction: column;
  }
  /* min-block-size is what lets a flex item shrink below its content;
     the floor keeps a picture on screen in a cell too short for the rest.
     The frames are object-fit: contain, so a shorter stage letterboxes
     them on the sides and the overlays keep their corners. */
  ha-card.fixed-height .stage {
    flex: 0 1 auto;
    min-block-size: 96px;
  }
  ha-card.fixed-height .timeline,
  ha-card.fixed-height .name,
  ha-card.fixed-height .dayrow,
  ha-card.fixed-height .timerow,
  ha-card.fixed-height .warning {
    flex-shrink: 0;
  }
  /* flex-shrink 4 against the stage's 1: the export absorbs the squeeze
     first, and only once it sits on its floor does the stage give up a
     pixel. The wrapper takes the flex, the panel inside it scrolls, so the
     panel's border stays put while its rows move. The panel's 12 px
     padding keeps the focus rings inside the clip at either end of the
     scroll. In between, Tab scrolls a control only until its border meets
     the edge, which would cut its ring (2 px at a 2 px offset), so
     scroll-padding-block keeps 6 px clear. */
  ha-card.fixed-height .export {
    display: flex;
    flex-direction: column;
    flex: 0 4 auto;
    min-block-size: 140px;
  }
  ha-card.fixed-height .export-panel {
    flex: 1 1 auto;
    min-block-size: 0;
    overflow-y: auto;
    scroll-padding-block: 6px;
  }

  ha-card {
    overflow: hidden;
  }

  /* --- stage ------------------------------------------------------- */

  .stage {
    position: relative;
    width: 100%;
    aspect-ratio: var(--wtl-aspect);
    background: #000;
    overflow: hidden;
    /* For the export crop, which sizes itself to the letterboxed frame
       in cq units. Safe as size containment: the stage's height comes
       from its width and aspect-ratio, never from what is inside it. */
    container-type: size;
    container-name: wtl-stage;
  }

  /* The frame as object-fit: contain draws it inside the stage, so the
     crop window can be placed in percentages of the picture itself. */
  .crop-frame {
    position: absolute;
    inset: 0;
    margin: auto;
    width: min(100cqw, calc(100cqh * var(--wtl-frame-ratio)));
    height: min(100cqh, calc(100cqw / var(--wtl-frame-ratio)));
    overflow: hidden;
    pointer-events: none;
  }

  /* What the video keeps. The rest of the picture is dimmed by the
     window's own shadow, clipped to the frame above — one element, so
     the bright part and the dim part can never drift apart. */
  .crop-window {
    position: absolute;
    box-sizing: border-box;
    border: 2px solid var(--wtl-accent);
    box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.55);
    pointer-events: auto;
    touch-action: none;
  }

  .crop-window.x {
    cursor: ew-resize;
  }

  .crop-window.y {
    cursor: ns-resize;
  }

  /* Wrapper whose only job is to be a stacking context.

     revealFrame() writes z-index onto the two layers so the incoming
     frame paints over the outgoing one. Without this wrapper that
     z-index competes with every other child of .stage — the timestamp,
     the live/gap badge, the sensor readout, the error panel — all of
     which are positioned at z-index auto and had been relying on DOM
     order to paint on top. Adding z-index to the images silently pushed
     the whole overlay underneath an opaque photo.

     position + a numeric z-index makes this element a stacking context,
     so the layers' z-index is scoped to this subtree and can only ever
     rank the two images against each other. */
  .layers {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    cursor: pointer;
  }

  /* Inset, because the layers fill the stage — an outset ring would be
     clipped away by the stage's own overflow and the focus state would
     be invisible exactly where it matters most. */
  .layers:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: -2px;
  }

  /* opacity, z-index and transition are set imperatively by
     revealFrame() and are deliberately absent here.

     They used to live in this block as a symmetric crossfade: outgoing
     1 -> 0 while incoming 0 -> 1. That is not a crossfade. Two stacked
     elements with independent opacities do not composite to an opaque
     result — at the midpoint the stage renders

         0.5*new + 0.25*old + 0.25*background

     and this background is #000, so every frame transition dipped ~25%
     toward black. A per-frame luminance pulse is exactly the artifact
     the deflicker pass exists to remove.

     The fix holds the outgoing frame fully opaque underneath and fades
     only the incoming one in on top of it, compositing to

         b*new + (1-b)*old

     with no background term. That needs z-order to follow which layer
     is incoming, and DOM order cannot express it: layer b always paints
     over layer a. Hence z-index, hence inline.

     Gap dimming is folded into --wtl-frame-filter rather than opacity,
     so it cannot collide with the fade. */
  .layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    opacity: 0;
    filter: var(--wtl-frame-filter, none);
  }

  .empty .detail {
    font-size: var(--ha-font-size-s, 12px);
    opacity: 0.75;
    max-width: 34ch;
  }

  .empty {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    gap: 8px;
    padding: 16px;
    text-align: center;
    color: var(--wtl-muted);
    font-size: var(--ha-font-size-m, 14px);
  }

  /* --- overlays ---------------------------------------------------- */

  /* The overlays' scrims are flat on purpose: no backdrop-filter. Five
     blurred scrims over the picture cost a wall tablet (Galaxy Tab A8)
     about 10 points of CPU whenever anything on screen animated, the
     card's own playback and minute fade included, because the WebView
     redraws the whole frame and re-blurs each one every time. A flat
     60 % scrim keeps the text as legible at none of that cost.

     Passive labels, so they must not eat the click that opens the
     camera's more-info dialog — they sit over the picture and would
     otherwise punch two dead rectangles into it. */
  .stamp,
  .badge {
    pointer-events: none;
    position: absolute;
    padding: 4px 8px;
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: var(--ha-font-size-s, 12px);
    /* Digits must not shift width as the clock ticks. */
    font-variant-numeric: tabular-nums;
  }

  /* Top-left, because the controls now own the bottom of the stage. */
  .stamp {
    left: 8px;
    top: 8px;
  }

  .badge {
    right: 8px;
    top: 8px;
    letter-spacing: 0.06em;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .badge.live {
    background: var(--wtl-accent);
  }

  .badge.gap {
    background: var(--wtl-gap);
  }

  /* Generates no box, so the blocks inside it position themselves
     against .stage exactly as they did when there was only ever one.
     It becomes a real element only in the narrow pair layout, and only
     through .pair — see the container query below. */
  .readouts {
    display: contents;
  }

  /* Back on the bottom-right corner. It shares that edge with the centred
     control pill, which is fine while there is room between them — the
     container query below moves it to the top before the two can meet. */
  .readout {
    position: absolute;
    right: 8px;
    bottom: 8px;
    display: grid;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-variant-numeric: tabular-nums;
    /* Taller than the picture, the readings scroll inside it instead of
       running off the stage, where the stage's clip cut them away. The
       cap keeps the block clear of the badge row at the top, and does
       nothing while the readings fit. Contained, so reaching the end does
       not scroll the dashboard behind the card. Border-box, so the caps
       and max-width here and below include the padding; under content-box
       the block runs 16 px past its cap, onto the pill, and 20 px past its
       max-width. */
    box-sizing: border-box;
    max-block-size: calc(100% - 48px);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
  }

  /* The second block takes the opposite corner. Nothing else changes:
     the block that was already there keeps the rule above untouched, so
     adding this one cannot move it. */
  .readout.left {
    right: auto;
    left: 8px;
  }

  /* Folded to the eye alone. The scrim shrinks with it — a block that
     kept its padding would leave a dark square on the picture, which is
     the thing folding it away was meant to clear. */
  .readout.folded {
    padding: 2px;
    /* The button alone never overflows, and a scroll clip 2 px out would
       cut its focus ring. */
    overflow: visible;
  }

  /* Heading and fold control on one line. The heading is optional, so
     the row is justified from the end: with no title the eye still
     lands on the block's trailing edge instead of its leading one. */
  .readout-head {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    margin-bottom: 2px;
  }

  /* Opt-in heading for the readings block. Only rendered when the config
     carries a non-empty string, so the default look is unchanged. */
  .readout-title {
    font-size: var(--ha-font-size-s, 12px);
    font-weight: var(--ha-font-weight-medium, 500);
    color: rgba(255, 255, 255, 0.95);
    /* Takes the slack so the eye is pushed to the far edge, and keeps
       the heading over the labels it introduces: the block is
       right-aligned against the frame, and a heading that hugged the
       same edge would drift away from them. */
    flex: 1;
    text-align: left;
  }

  /* Sized down hard from the 48px default — this sits inside an overlay
     that is only a few rows tall, and the pill's 40px would dominate the
     block it belongs to. 24px is the WCAG 2.5.8 minimum, and the floor.

     Every icon-button size here is set twice. Home Assistant's
     ha-icon-button moved onto ha-button, which reads
     --ha-icon-button-size; older frontends read --mdc-icon-button-size.
     Setting only the old one left every button at the new 48px default.

     Quiet until wanted: it matches .readout-name's weight so it reads as
     part of the block's furniture rather than competing with the values,
     and comes up to full white on hover and focus like the rows do. */
  .readout-fold {
    flex: none;
    color: rgba(255, 255, 255, 0.75);
    --ha-icon-button-size: 24px;
    --mdc-icon-button-size: 24px;
    --ha-icon-button-padding-inline: 0;
    --mdc-icon-size: 16px;
  }

  /* Overhangs the heading row instead of setting its height. The 24px
     target is what WCAG asks for, not what the row needs: left to size
     the row it made the heading twice as tall as a reading. The negative
     margin stays inside the block's own padding, so nothing it overlaps
     is another control. A folded block is the button alone and keeps
     its full size. */
  .readout-head .readout-fold {
    margin-block: -4px;
    margin-inline-end: -6px;
  }

  /* :focus-within, not :focus-visible. ha-icon-button puts outline:none
     on its host and keeps focus on the button inside its shadow root, so
     a :focus-visible rule aimed at the host never matches. The ring
     itself comes from mwc-icon-button either way — this is only the
     colour coming up to meet the hover state. */
  .readout-fold:hover,
  .readout-fold:focus-within {
    color: #fff;
  }

  .readout-row {
    display: flex;
    align-items: baseline;
    gap: 8px;
    cursor: pointer;
    border-radius: 4px;
    font-size: var(--ha-font-size-s, 12px);
    /* Pinned so the icon has a known box to be centred against. With an
       inherited line-height the row's height varies with the theme, and
       a centred icon drifts off the text by however much it differs. */
    line-height: 1.25;
    /* In readings that scroll, focus brings the row in to this margin
       rather than flush with the edge, so its 3 px ring (below) stays
       inside the scroller's clip. */
    scroll-margin-block: 4px;
  }

  /* display is explicit because a custom element is inline by default,
     and width/height on an inline box are ignored — the icon then sized
     itself from --mdc-icon-size alone and sat on the text baseline
     rather than beside it.

     The row is baseline-aligned for the text, so the icon opts out with
     align-self and centres on the line box instead. At 1.25 line-height
     the box is 1.25em and the icon 1.05em, putting its centre 0.625em
     down; the text's optical centre (baseline at ~1.03em, cap height
     ~0.7em) lands at ~0.68em. Close enough to read as aligned, and it
     holds at any font size because every term is in em. */
  .readout-icon {
    display: block;
    --mdc-icon-size: 1.05em;
    width: 1.05em;
    height: 1.05em;
    flex: none;
    align-self: center;
    /* Optical nudge, not geometry. Centring on the line box is correct to
       within half a pixel, but the row's cross size is set by the text's
       descenders, which sit lower than anything in an MDI glyph — so a
       mathematically centred icon still reads slightly low. Bottom margin
       lifts a centre-aligned item by half its value. */
    margin-bottom: 0.16em;
  }

  .readout-name {
    color: rgba(255, 255, 255, 0.75);
  }

  .readout-value {
    margin-left: auto;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .readout-row.stale .readout-value {
    opacity: 0.55;
  }

  /* Outset here, unlike the layers: the readout sits inside the stage
     with room around it, so the ring reads better outside the text than
     cutting through it. */
  .readout-row:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 1px;
  }

  .readout-row:hover .readout-name {
    color: #fff;
  }

  .spark-wrap {
    margin: 2px 0 4px;
    color: rgba(255, 255, 255, 0.7);
  }

  .spark {
    display: block;
    width: 100%;
    height: 34px;
  }

  /* Night behind the line. Deliberately faint: it is context for the
     reading, not a series of its own, and it has to stay readable over
     an arbitrary photograph in both a bright frame and a dark one.
     currentColor picks up .spark-wrap's white, so it darkens nothing —
     it lifts the night, which is the only direction that works on a
     scrim that is already black. */
  .spark-night {
    fill: currentColor;
    opacity: 0.12;
  }

  /* The chart's units. Lives in HTML rather than inside the SVG because
     the SVG is preserveAspectRatio="none" — an in-chart <text> would be
     stretched horizontally by whatever width the block happens to be, and
     that width is content-driven in the corner layout and near
     full-bleed in the stacked one.

     Ends pushed apart: how far it moved reads against the chart's
     vertical extent, how long over reads against its horizontal one, so
     each label sits on the axis it describes. */
  .spark-scale {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-top: 1px;
    font-size: var(--ha-font-size-xs, 10px);
    line-height: 1.2;
    color: rgba(255, 255, 255, 0.6);
    white-space: nowrap;
  }

  .readout-at {
    font-size: var(--ha-font-size-xs, 10px);
    color: rgba(255, 255, 255, 0.6);
  }

  /* --- controls ---------------------------------------------------- */

  /* A pill over the frame instead of a bar under it. Removing the row
     from the flow is most of the height this card saves, and the
     controls belong to the picture anyway. Same dark scrim as the other
     stage overlays so it stays legible over any frame. */
  .controls {
    position: absolute;
    left: 50%;
    bottom: 8px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 2px 6px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    /* Smaller than the 48px default so the pill stays slim, still well
       over the 24px WCAG 2.5.8 minimum target. */
    --ha-icon-button-size: 40px;
    --mdc-icon-button-size: 40px;
    --mdc-icon-size: 20px;
  }

  /* The one control people reach for without looking, so it carries the
     extra weight. Size is the whole signal — no accent colour, which
     would compete with the LIVE badge for the eye. */
  .controls .play {
    --ha-icon-button-size: 46px;
    --mdc-icon-button-size: 46px;
    --mdc-icon-size: 26px;
  }

  /* Divides transport from the controls that are not transport. A hairline
     rather than a gap: the gap alone reads as a rendering accident at this
     size, and the eye needs the group boundary to be deliberate. */
  .sep {
    width: 1px;
    height: 18px;
    margin: 0 5px;
    background: rgba(255, 255, 255, 0.28);
  }

  .speed {
    min-width: 40px;
    min-block-size: 36px;
    padding: 6px 8px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  .speed:hover {
    background: rgba(255, 255, 255, 0.18);
  }

  .speed:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
  }

  /* Below 320 px the full pill (six 40 px controls and the 46 px play
     button) would run past the stage's edges. The step buttons go first:
     the scrubber and the arrow keys still step one frame, and what stays
     keeps a 36 px target, the play button 40 px. Measured against the
     stage, which is the pill's containing block, not the card. */
  @container wtl-stage (inline-size < 320px) {
    .controls {
      gap: 0;
      padding: 2px 4px;
      --ha-icon-button-size: 36px;
      --mdc-icon-button-size: 36px;
      --mdc-icon-size: 18px;
    }

    .controls .step {
      display: none;
    }

    .controls .play {
      --ha-icon-button-size: 40px;
      --mdc-icon-button-size: 40px;
      --mdc-icon-size: 22px;
    }

    .speed {
      min-width: 36px;
      padding: 6px 4px;
    }
  }

  /* --- name ------------------------------------------------------- */

  /* The card's title or the camera's name, one line above the picture.
     Not the ha-card header: its large type wrapped a two-word name over
     two lines on a phone and cost the picture a row. */
  .name {
    padding: 6px 12px;
    overflow: hidden;
    color: var(--wtl-text);
    font-weight: 500;
    line-height: 1.3;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .name.small {
    font-size: var(--ha-font-size-m, 14px);
  }

  .name.medium {
    font-size: var(--ha-font-size-l, 16px);
  }

  .name.large {
    font-size: var(--ha-font-size-xl, 20px);
  }

  /* --- day timeline ---------------------------------------------- */

  /* Two rows under the picture instead of the pill over it: the day with
     the buttons that are not transport, then transport and the scrubber.
     On the card surface, so theme colours rather than the stage's white
     on black. Wraps rather than overflows: on a narrow card the buttons
     drop under the date instead of pushing the row past the edge. */
  .dayrow,
  .timerow {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 6px;
    color: var(--wtl-text);
    --ha-icon-button-size: 40px;
    --mdc-icon-button-size: 40px;
    --mdc-icon-size: 22px;
  }

  .dayrow {
    flex-wrap: wrap;
    padding-top: 6px;
    /* Slimmer than the transport: a phone in portrait has to fit the
       date and all four buttons on one line. Still over the 24 px
       WCAG 2.5.8 minimum. */
    --ha-icon-button-size: 36px;
    --mdc-icon-button-size: 36px;
    --mdc-icon-size: 20px;
  }

  .grow {
    flex: 1;
  }

  /* The native picker: a calendar on every phone for free, and the
     keyboard and screen reader handling that comes with it. */
  .date {
    block-size: 32px;
    box-sizing: border-box;
    padding: 0 6px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
    background: var(--wtl-surface);
    color: var(--wtl-text);
    font: inherit;
    font-size: var(--ha-font-size-m, 14px);
    color-scheme: light dark;
  }

  .date:focus-visible,
  .now:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
  }

  /* On the card surface the speed button needs the border the pill's
     scrim gave it for free. */
  .dayrow .speed {
    min-block-size: 32px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
  }

  .dayrow .speed:hover {
    background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
  }

  /* Back to the live edge. Filled while the picture is live, so the
     button doubles as the answer to "am I looking at now?". */
  .now {
    min-block-size: 32px;
    padding: 0 10px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--ha-font-size-s, 12px);
    font-weight: 500;
    text-transform: uppercase;
    cursor: pointer;
  }

  /* Lit while the playback repeats, the way .now is lit while live. */
  .loop.on {
    color: var(--wtl-accent);
  }

  .now.on {
    border-color: var(--wtl-accent);
    background: var(--wtl-accent);
    color: var(--text-primary-color, #fff);
  }

  .timerow .play {
    --ha-icon-button-size: 44px;
    --mdc-icon-button-size: 44px;
    --mdc-icon-size: 28px;
  }

  /* The scrubber takes what the buttons leave. min-inline-size 0, or the
     flex item keeps its content's width and the clock is pushed off. */
  .timerow .timeline {
    flex: 1;
    min-inline-size: 0;
    margin: 4px 6px;
  }

  .clock {
    min-inline-size: 3em;
    text-align: end;
    font-size: var(--ha-font-size-m, 14px);
    font-variant-numeric: tabular-nums;
  }

  /* A narrow phone: the date and the buttons tighten up, and below
     300 px the step buttons go, as on the pill; the scrubber and the
     arrow keys still step one frame. */
  @container wtl-card (inline-size < 380px) {
    .dayrow,
    .timerow {
      padding: 0 2px;
      gap: 0;
    }

    .dayrow {
      padding-top: 6px;
    }

    .date {
      padding: 0 2px;
      font-size: var(--ha-font-size-s, 12px);
    }

    .now {
      padding: 0 6px;
    }

    .dayrow .speed {
      min-width: 34px;
      padding: 0 4px;
    }
  }

  @container wtl-card (inline-size < 300px) {
    .timerow .step {
      display: none;
    }
  }

  /* --- exported video ---------------------------------------------- */

  /* Over everything on the stage, the controls included. Last in DOM
     order, so it paints on top without a z-index of its own (see
     .layers). Black like the stage, so a video cropped to another shape
     letterboxes into the same frame. */
  .player {
    position: absolute;
    inset: 0;
    background: #000;
  }

  .player video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  /* The badges' corner and scrim. Top right, where the video's own
     controls never sit. */
  .player-close {
    position: absolute;
    top: 8px;
    right: 8px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    --ha-icon-button-size: 40px;
    --mdc-icon-button-size: 40px;
    --mdc-icon-size: 20px;
  }

  /* --- scrubber ---------------------------------------------------- */

  /* Dates, bar and clock times as one block. The bands are in normal
     flow and the marks live inside the track, so all three are keyed off
     the same percentage and cannot drift apart. */
  /* The top margin is load-bearing: the date band is the first thing
     under the frame, and with no gap the labels read as part of the
     picture rather than as the timeline's heading. */
  .timeline {
    margin: 12px 12px 8px;
  }

  .band {
    position: relative;
    height: 12px;
  }

  .band.dates {
    margin-bottom: 1px;
  }

  .band.times {
    margin-top: 1px;
  }

  .track {
    position: relative;
    height: 40px; /* WCAG 2.5.8 target size, kept even though the bar is thin */
  }

  /* Behind the bar, not beside it. Paint order is DOM order — the marks
     render before the rail — because a z-index here would re-enter the
     stacking competition .layers exists to contain. */
  /* Night behind the scrubber, in the same faint-band language the charts
     use — learned once, read in both places. First child of .track, so
     paint order puts it under the marks, the rail and the fill without
     anyone reaching for z-index.

     Deliberately not a curve of solar elevation. A sine would be prettier
     and would say less: the scrubber is a control, and what it owes the
     viewer is which stretches of the archive are dark frames not worth
     scrubbing to. Elevation is not that, and a ripple through a bar that
     already carries day ticks, gap runs and a fill would read as texture
     rather than as information. */
  .nights {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* currentColor, not a fixed tone: unlike the overlay bands this sits on
     the card surface, which follows the Home Assistant theme and may be
     light. Tying it to the text colour means night darkens a light theme
     and lifts a dark one, which is the only direction that works on
     each. Fainter than the chart's for the same reason — there is no
     black scrim here to compete with. */
  .night {
    position: absolute;
    top: 0;
    bottom: 0;
    background: currentColor;
    opacity: 0.07;
  }

  /* The stretch of the timeline an export would cover. The same idiom
     as the night bands — a tinted span behind the bar, placed by DOM
     order rather than z-index — but in the accent colour and far
     stronger: night is context, this is a selection the user made and
     has to be able to see while dragging the playhead to its other end. */
  .export-band {
    position: absolute;
    top: 50%;
    height: 20px;
    /* A one-frame selection still has to be findable on the bar. */
    min-width: 3px;
    transform: translateY(-50%);
    border-radius: 3px;
    background: var(--wtl-accent);
    opacity: 0.25;
    pointer-events: none;
  }

  /* Grips on the band's ends. After the scrubber's input in the DOM, so
     they paint over it and take the pointer from it; the band between
     them stays inert, so a press inside the range still scrubs. */
  .export-handle {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 24px;
    transform: translate(-50%, -50%);
    box-sizing: border-box;
    border: 2px solid var(--wtl-surface);
    border-radius: 4px;
    background: var(--wtl-accent);
    cursor: ew-resize;
    touch-action: none;
  }

  /* A 24 x 40 target for a finger, around a grip drawn narrower so it
     does not hide the frames it sits on. */
  .export-handle::before {
    content: "";
    position: absolute;
    inset: -8px -7px;
  }

  .marks {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* Centred on the rail so each mark reads as a tick the bar runs
     through, showing equally above and below it.

     The marks carry their own colour, deliberately not the rail's. Both
     were --wtl-divider, which is the token for "barely there" — so the
     scale dissolved into the bar it sits behind and read as hidden
     rather than quiet.

     Weight is graded rather than uniform, because the hierarchy is the
     information: minor ticks say the scale is continuous, day boundaries
     are what you actually navigate by, month starts are the rarest and
     strongest. Only 6px of a minor tick clears the 6px rail, so the
     contrast has to do the work the length cannot. */
  .mark {
    position: absolute;
    top: 50%;
    width: 1px;
    height: 18px;
    transform: translate(-50%, -50%);
    background: var(--wtl-muted);
    opacity: 0.5;
  }

  .mark.day {
    height: 26px;
    background: var(--wtl-text);
    opacity: 0.85;
  }

  .mark.month {
    height: 34px;
    width: 2px;
    background: var(--wtl-text);
    opacity: 1;
  }

  .rail,
  .fill,
  .gap-run {
    position: absolute;
    top: 50%;
    height: 6px;
    transform: translateY(-50%);
    border-radius: 3px;
    pointer-events: none;
  }

  .rail {
    left: 0;
    right: 0;
    background: var(--wtl-divider);
  }

  .fill {
    left: 0;
    background: var(--wtl-accent);
    opacity: 0.65;
  }

  .gap-run {
    background: repeating-linear-gradient(
      45deg,
      var(--wtl-gap) 0 3px,
      transparent 3px 6px
    );
    opacity: 0.8;
  }

  input[type="range"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    background: transparent;
    appearance: none;
    cursor: pointer;
  }

  input[type="range"]:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
    border-radius: 4px;
  }

  input[type="range"]::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    border: 2px solid var(--wtl-surface);
    border-radius: 50%;
    background: var(--wtl-accent);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  }

  input[type="range"]::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border: 2px solid var(--wtl-surface);
    border-radius: 50%;
    background: var(--wtl-accent);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  }

  /* --- ruler labels ------------------------------------------------ */

  /* Two bands, dates above the bar and clock times below, so the label
     families never have to be thinned against each other — each only
     collides with its own kind. Dates go on top because a day boundary
     is the coarser unit: the eye reads them as headings over the scale.

     line-height is pinned rather than inherited. The bands are fixed
     height, so a label's box height has to be known here; inheriting
     HA's 1.5 made the date box 17px tall in a 12px band and it spilled
     into the marks below. */
  .lab {
    position: absolute;
    left: 0;
    transform: translateX(-50%);
    font-size: var(--ha-font-size-xs, 10px);
    line-height: 1;
    color: var(--wtl-muted);
    white-space: nowrap;
    pointer-events: none;
  }

  .lab.time {
    top: 0;
    /* Clock digits must not shuffle the label's centre as they change. */
    font-variant-numeric: tabular-nums;
    opacity: 0.7;
  }

  /* Slightly stronger than the clock row: it is the heading, and it
     appears far less often, so it can afford the weight without turning
     the timeline into noise. */
  .lab.date {
    bottom: 0;
    font-weight: 500;
    color: var(--wtl-text);
  }

  /* --- video export ------------------------------------------------ */

  /* Under the timeline, in normal flow. Deliberately not a button on the
     control pill: the pill's width is what the narrow-layout breakpoints
     above are derived from, and export is a once-in-a-while action that
     does not belong among the transport controls anyway.

     Every control here is a native element. Home Assistant's own
     (ha-button, ha-switch, ha-select) are loaded lazily by whichever
     core panel needs them first, so in a card they may or may not be
     registered — and an unregistered custom element renders as nothing
     at all, with no error. */
  .export {
    margin: 0 12px 10px;
    font-size: var(--ha-font-size-s, 12px);
  }

  /* The missing-entity alert: under the stage it sits flush against the
     timeline's own top margin; alone in the card it needs the bottom too. */
  .warning {
    padding: 12px 12px 0;
  }
  .warning:last-child {
    padding-bottom: 12px;
  }

  .export button,
  .export-download,
  .export-watch {
    font: inherit;
    cursor: pointer;
  }

  .export button:focus-visible,
  .export-download:focus-visible,
  .export-watch:focus-visible,
  .export-browse:focus-visible,
  .export-check input:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
  }

  .export-panel {
    display: grid;
    /* minmax(0, …), not the implicit auto track: auto can't shrink below
       the widest row's min-content, and the size slider's is wider than a
       six-column cell, which would push every row past the panel's edge.
       Capped, each row wraps inside the panel instead. */
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    margin-top: 4px;
    padding: 12px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
    color: var(--wtl-text);
  }

  /* From and To side by side while there is room, stacked when not. */
  .export-ends {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 10px 16px;
  }

  .export-end {
    display: grid;
    gap: 4px;
    justify-items: start;
  }

  .export-label {
    color: var(--wtl-muted);
  }

  /* Digits must not shift width as the range is moved. */
  .export-stamp {
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    font-variant-numeric: tabular-nums;
  }

  .export-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
  }

  .export-chip {
    min-height: 28px;
    padding: 4px 10px;
    border: 1px solid var(--wtl-divider);
    border-radius: 999px;
    background: none;
    color: inherit;
    font-variant-numeric: tabular-nums;
  }

  .export-chip:hover {
    border-color: var(--wtl-muted);
  }

  /* The chosen frame rate. Border and tint, not colour alone, so it
     still reads as selected in forced-colours and to anyone who cannot
     tell the accent from the divider. */
  .export-chip[aria-pressed="true"] {
    border-color: var(--wtl-accent);
    border-width: 2px;
    padding: 3px 9px;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .export-check {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
    cursor: pointer;
  }

  .export-check input {
    width: 16px;
    height: 16px;
    margin: 0;
    accent-color: var(--wtl-accent);
  }

  .export-summary {
    color: var(--wtl-muted);
    font-variant-numeric: tabular-nums;
  }

  /* Indented under its checkbox, so the size reads as belonging to it. */
  .export-size {
    display: inline-flex;
    /* The slider and its value drop to a second line where the row is
       narrower than the three of them (a six-column cell). */
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-left: 8px;
  }

  /* Undoes the scrubber's rules, which style every range input in the
     card: that one is stretched invisibly over the timeline track and
     draws its own thumb. This one is an ordinary slider in a row. */
  .export-size input[type="range"] {
    position: static;
    inset: auto;
    width: 140px;
    height: auto;
    margin: 0;
    background: none;
    appearance: auto;
    accent-color: var(--wtl-accent);
  }

  /* Fixed width, so the slider does not jump as the number grows a digit. */
  .export-size-value {
    min-width: 11ch;
    color: var(--wtl-muted);
    font-variant-numeric: tabular-nums;
  }

  /* The folder is for finding and tidying up old exports, so it is always
     there — but quiet, and free to break anywhere in a long path. The
     link gets a line of its own, so a narrow card never splits it. */
  .export-folder {
    display: grid;
    gap: 4px;
    justify-items: start;
    color: var(--wtl-muted);
    overflow-wrap: anywhere;
  }

  /* A text link, not a button: it leaves the card for another panel, and
     a second filled control here would compete with the export itself. */
  .export-browse {
    color: var(--wtl-accent);
    white-space: nowrap;
  }

  .export-hint {
    margin: -6px 0 0;
    color: var(--wtl-muted);
    line-height: 1.45;
  }

  .export-format {
    display: grid;
    gap: 8px;
  }

  .export-format .export-hint {
    margin: 0;
  }

  .export-tiles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
    gap: 8px;
  }

  /* Larger than the chips: the format decides the shape of everything
     else, and the icon is the quickest way to read which one is which. */
  .export-tile {
    display: grid;
    justify-items: center;
    gap: 2px;
    min-height: 64px;
    padding: 8px 4px;
    border: 1px solid var(--wtl-divider);
    border-radius: 10px;
    background: none;
    color: inherit;
    --mdc-icon-size: 22px;
  }

  .export-tile:hover {
    border-color: var(--wtl-muted);
  }

  .export-tile[aria-pressed="true"] {
    border: 2px solid var(--wtl-accent);
    padding: 7px 3px;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .export-tile:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .export-ratio {
    min-height: 1.2em;
    color: var(--wtl-muted);
    font-size: var(--ha-font-size-xs, 10px);
    font-weight: normal;
    font-variant-numeric: tabular-nums;
  }

  .export-crop {
    display: grid;
    grid-template-columns: auto minmax(100px, 1fr) auto;
    align-items: center;
    gap: 4px 10px;
  }

  .export-crop input[type="range"] {
    position: static;
    inset: auto;
    width: 100%;
    height: auto;
    margin: 0;
    background: none;
    appearance: auto;
    accent-color: var(--wtl-accent);
  }

  .export-crop-ends {
    grid-column: 2;
    display: flex;
    justify-content: space-between;
    color: var(--wtl-muted);
    font-size: var(--ha-font-size-xs, 10px);
  }

  .export-note {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0;
    padding: 8px 10px;
    border: 1px solid var(--wtl-accent);
    border-radius: 8px;
    line-height: 1.45;
    --mdc-icon-size: 18px;
  }

  .export-note ha-icon {
    flex: none;
    color: var(--wtl-accent);
  }

  .export-stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
  }

  .export-stats div {
    display: grid;
    gap: 2px;
  }

  .export-stats dt {
    color: var(--wtl-muted);
  }

  .export-stats dd {
    margin: 0;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    font-variant-numeric: tabular-nums;
  }

  .export-warning {
    margin: 0;
    padding: 8px 10px;
    border: 1px solid var(--wtl-gap);
    border-radius: 8px;
    color: var(--wtl-gap);
    line-height: 1.45;
  }

  .export-links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  /* Download stays the filled one; watching is the lighter errand. */
  .export-watch {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 18px;
    border: 1px solid var(--wtl-accent);
    border-radius: 999px;
    background: none;
    color: var(--wtl-accent);
    font-weight: var(--ha-font-weight-medium, 500);
    text-decoration: none;
    --mdc-icon-size: 18px;
  }

  .export-go,
  .export-download {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 18px;
    border: 0;
    border-radius: 999px;
    background: var(--wtl-accent);
    color: var(--text-primary-color, #fff);
    font-weight: var(--ha-font-weight-medium, 500);
    text-decoration: none;
    --mdc-icon-size: 18px;
  }

  /* While an export runs the form is locked, and has to look it:
     a control that ignores a press without saying why reads as a
     broken card. */
  .export-go:disabled,
  .export-chip:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .export-chip:disabled:hover {
    border-color: var(--wtl-divider);
  }

  .export-status {
    display: grid;
    gap: 8px;
    justify-items: start;
  }

  .export-status .detail {
    color: var(--wtl-muted);
    overflow-wrap: anywhere;
  }

  .export-error {
    color: var(--wtl-gap);
  }

  .export-progress {
    width: 100%;
    height: 6px;
    border-radius: 3px;
    background: var(--wtl-divider);
    overflow: hidden;
  }

  .export-progress span {
    display: block;
    height: 100%;
    background: var(--wtl-accent);
  }

  /* --- editor ------------------------------------------------------ */

  /* The editor is laid out by HA's own pieces — ha-form and
     ha-expansion-panel — and these rules only space them. Nothing here
     sets a colour HA's theme does not already own. */
  .ed {
    display: grid;
    gap: 16px;
  }

  .ed-groups {
    display: grid;
    gap: 8px;
  }

  .ed-body {
    display: grid;
    gap: 12px;
    padding: 4px 0 8px;
  }

  .ed-hint {
    margin: 0;
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-s, 12px);
    line-height: 1.45;
  }

  /* The readings as one list in one outline, rows divided by a rule —
     the shape of HA's own entity lists, and quieter than a box per row. */
  .ed-rows {
    margin: 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-border-radius-md, 8px);
    overflow: hidden;
  }

  .ed-row + .ed-row {
    border-top: 1px solid var(--divider-color);
  }

  .ed-row-head {
    display: flex;
    align-items: center;
    gap: 0;
    padding-inline-end: 4px;
    color: var(--secondary-text-color);
  }

  /* The whole name area opens the row: a big target, a real button. */
  .ed-row-main {
    display: flex;
    flex: 1;
    min-width: 0;
    min-height: 56px;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 8px 12px;
    border: 0;
    background: none;
    color: var(--primary-text-color);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .ed-row-main:hover {
    background: color-mix(in srgb, var(--primary-color) 6%, transparent);
  }

  .ed-row-main:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }

  .ed-row-titles {
    display: grid;
    flex: 1;
    min-width: 0;
  }

  .ed-row-name {
    font-weight: var(--ha-font-weight-medium, 500);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ed-row-summary {
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-s, 12px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ed-chevron {
    flex: none;
    color: var(--secondary-text-color);
  }

  .ed-row.open .ed-chevron {
    transform: rotate(180deg);
  }

  .ed-row-body {
    display: grid;
    gap: 12px;
    padding: 4px 12px 12px;
  }

  /* A reading's colour, so the list can be matched to the overlay. */
  .ed-dot {
    flex: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    box-shadow: 0 0 0 1px var(--divider-color);
  }

  .ed-color {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .swatch {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
  }

  .swatch input[type="color"] {
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--divider-color);
    border-radius: 50%;
    background: none;
    cursor: pointer;
  }

  .swatch input[type="color"]::-webkit-color-swatch-wrapper {
    padding: 4px;
  }

  .swatch input[type="color"]::-webkit-color-swatch {
    border: 0;
    border-radius: 50%;
  }

  .swatch input[type="color"]::-moz-color-swatch {
    border: 0;
    border-radius: 50%;
  }

  .swatch input[type="color"]:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  .ed-color-text {
    display: grid;
    gap: 2px;
  }

  .ed-fallback {
    display: grid;
    gap: 8px;
  }

  .ed-fallback h4 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  /* --- responsive -------------------------------------------------- */

  /* Two blocks run out of room sooner than one, so the pair gets its own
     breakpoint rather than inheriting the number below.

     Re-derived rather than reused: the pill is centred at ~212px, so its
     left edge sits at W/2 - 106. The left-hand block starts 8px in and a
     three-sensor block runs ~230px, putting its right edge at ~238. Those
     meet at W ≈ 688 — the single block's 620 would let the pair overlap
     the pill for most of a phone's width.

     Stacked rather than side by side, because below this width there is
     no arrangement of two blocks along the bottom edge that clears the
     centred pill at all. */
  @container wtl-card (max-width: 700px) {
    /* The wrapper becomes a box only here. Every declaration in this
       block is scoped to .pair, which is what keeps a single block on
       exactly the layout it had before the second one existed. */
    .readouts.pair {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      /* The stack is the one scroller here, stopping above the control
         pill (a 46 px play button in 2 px of padding, 8 px off the
         bottom) with a gap. */
      max-block-size: calc(100% - 74px);
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
    }

    /* Back into normal flow so the column can stack them. The corner pins
       are inert on a static box, but the centring transform below is not
       — left unset it would drag both blocks half their width off centre.
       Uncapped, so a block never scrolls inside the scrolling stack. */
    .readouts.pair .readout {
      position: static;
      transform: none;
      max-width: 100%;
      max-block-size: none;
      overflow: visible;
    }

    /* Moved below the right-hand block, against DOM order. That block was
       there first, and is the one a single-block card would have shown on
       its own. By order, not column-reverse: a column-reverse scroller
       starts scrolled to its end, which would hide the top block. */
    .readouts.pair .readout.left {
      order: 1;
    }

  }

  /* Breakpoint set by the collision, not by a round number.

     The control pill is centred and the readout is right-aligned, so the
     two close on each other as the card narrows. The pill is ~212px, and
     a three-sensor readout runs ~230px, which puts the meeting point just
     past 600px — hence 620px, with a little margin because the readout's
     width follows its content. Below that the readout moves to the top
     row, between the timestamp and the badge, and below them on the
     narrowest stages (the wtl-stage query further down). */
  @container wtl-card (max-width: 620px) {
    /* Cleared explicitly: the base rule pins the bottom-right corner, and
       an unset side would leave the box anchored to both. */
    .readout {
      right: auto;
      bottom: auto;
      /* Same top edge as the timestamp and the badge, down to a 480 px
         stage, so the three overlays read as one row across the top of
         the frame instead of three boxes at unrelated heights. Kept in step with .stamp and
         .badge by a test rather than by memory. */
      top: 8px;
      left: 50%;
      transform: translateX(-50%);
      max-width: calc(100% - 16px);
      /* Top-anchored now, so the cap stops it above the control pill
         instead (see .readouts.pair). */
      max-block-size: calc(100% - 74px);
    }

    /* A card configured with only the left block still gets one centred
       block up here. Without this its edge pin outranks the centring
       above — more specific — and it would sit at left: 8px while the
       transform pulled it half its own width off the frame. */
    .readout.left {
      left: 50%;
    }

  }

  /* Below this the timestamp, the readout and the badge no longer fit on
     one row. The stamp ends ~112 px into the stage (8 px offset, ~104 px
     wide) and a typical block is ~230 px, so a centred block keeps 6 px
     clear of it only on a stage of 2 x (112 + 6 + 115) = 466 px or more;
     at 380 px, a phone's section, it would cover the end of the time.
     Measured on the stage, which is what the overlays sit in. The block
     drops below the row instead: the pills end ~34 px down (8 px offset,
     4 px padding each side, an ~18 px line), so 40 px leaves a gap. The
     cap grows by the 32 px the top moved, so the block still stops above
     the control pill. In the pair layout the stack moves; the blocks
     inside it are static and ignore the top. */
  @container wtl-stage (inline-size < 480px) {
    .readout,
    .readouts.pair {
      top: 40px;
      max-block-size: calc(100% - 106px);
    }
  }

  /* prefers-reduced-motion is handled entirely in TypeScript, not here.

     The frame fade's transition is an inline style, and inline beats a
     stylesheet rule regardless of the media query, so a rule in this
     file would look correct and do nothing. fadeDurationMs() returns 0
     instead, and startAutoplayIfRequested() refuses to start playback,
     both via prefersReducedMotion(). */

  @media (forced-colors: active) {
    .fill,
    .gap-run,
    .export-band,
    .export-handle,
    .crop-window,
    .export-progress span {
      forced-color-adjust: none;
    }
  }
`,z=[1,2,4,8,16,32,64],B={autoplay:!1,speed:32,show_dayticks:!0,show_graph:!0,show_sun:!1,graph_hours:24,deflicker:50,show_export:!0,title_size:`small`,show_name:!0,day_timeline:!0,loop:!0,tap_fullscreen:!0},Le={decimals:1,show_icon:!1,graph:!1},Re=e=>e==null||e===``;function ze(e,t){let n={};for(let[t,r]of Object.entries(e))Re(r)||(n[t]=r);for(let[e,r]of Object.entries(t))e in n||(n[e]=r);return n}function Be(e,t){let n={...t},r={};for(let[t,i]of Object.entries(e))Re(i)||t in n&&n[t]===i||(r[t]=i);return r}function V(e){return ze(e,B)}function Ve(e){let t=e.graph_hours??B.graph_hours,n=Be(e,B);for(let r of[`entities`,`entities_left`]){let i=e[r];i!==void 0&&(i.length===0?delete n[r]:n[r]=i.map(e=>Ue(e,t)))}let{type:r,...i}=n;return{type:r,...i}}function He(e,t){return ze(e,{...Le,graph_hours:t})}function Ue(e,t){let{entity:n,...r}=Be(e,{...Le,graph_hours:t});return{entity:e.entity??``,...r}}function We(e,t){return e.graph_hours??t.graph_hours}var Ge=[{name:`camera_entity`,required:!0,selector:{entity:{filter:{domain:`camera`,integration:`webcam_timelapse`}}}},{name:`title`,selector:{text:{}}},{name:`title_size`,selector:{select:{mode:`dropdown`,options:[`small`,`medium`,`large`].map(e=>({value:e,label:`editor.sizes.${e}`}))}}},{name:`show_name`,selector:{boolean:{}}}],Ke=[{id:`right`,icon:`mdi:dock-right`},{id:`left`,icon:`mdi:dock-left`},{id:`graphs`,icon:`mdi:chart-line`},{id:`timeline`,icon:`mdi:timeline-clock-outline`},{id:`playback`,icon:`mdi:play-circle-outline`}],qe={graphs:[{name:`show_graph`,selector:{boolean:{}}},{name:`graph_hours`,selector:{number:{min:1,max:336,mode:`slider`,unit_of_measurement:`h`}},visible:e=>e.show_graph}],timeline:[{name:`day_timeline`,selector:{boolean:{}}},{name:`show_dayticks`,selector:{boolean:{}}},{name:`show_sun`,selector:{boolean:{}}}],playback:[{name:`speed`,selector:{select:{mode:`dropdown`,options:z.map(e=>({value:e,label:`${e}x`}))}}},{name:`autoplay`,selector:{boolean:{}}},{name:`loop`,selector:{boolean:{}}},{name:`tap_fullscreen`,selector:{boolean:{}}},{name:`deflicker`,selector:{number:{min:0,max:100,step:5,mode:`slider`}}},{name:`show_export`,selector:{boolean:{}}}]},H={right:{rows:`entities`,title:`overlay_title`},left:{rows:`entities_left`,title:`overlay_title_left`}};function Je(e,t){return[{name:`entity`,required:!0,selector:{entity:{}}},{type:`grid`,schema:[{name:`name`,selector:{text:{}}},{name:`unit`,selector:{text:{}}}]},{name:`decimals`,selector:{number:{min:0,max:4,mode:`box`}}},{name:`show_icon`,selector:{boolean:{}}},{name:`graph`,selector:{boolean:{}}},...e.graph===!0&&t.show_graph?[{name:`graph_hours`,selector:{number:{min:1,max:8760,mode:`box`,unit_of_measurement:`h`}}}]:[]]}function Ye(e,t,n){let r=V(t);switch(e){case`right`:case`left`:{let t=H[e],i=(r[t.rows]??[]).filter(e=>e.entity),a=i.length===0?n(`editor.summary.values_none`):i.length===1?n(`editor.summary.values_one`):n(`editor.summary.values_many`,String(i.length)),o=r[t.title]?.trim();return i.length>0&&o?`${o} · ${a}`:a}case`graphs`:return r.show_graph?n(`editor.summary.graph_window`,String(r.graph_hours)):n(`editor.summary.hidden`);case`timeline`:{let e=[r.show_dayticks?n(`editor.summary.day_marks`):null,r.show_sun?n(`editor.summary.nights`):null].filter(e=>e!==null);return[r.day_timeline?n(`editor.summary.one_day`):n(`editor.summary.whole_archive`),e.length>0?e.join(` · `):n(`editor.summary.no_marks`)].join(` · `)}case`playback`:return[`${r.speed}x`,r.autoplay?n(`editor.summary.autoplay`):null,r.loop?n(`editor.summary.loops`):null,r.show_export?n(`editor.summary.export_on`):n(`editor.summary.export_off`)].filter(e=>e!==null).join(` · `)}}var Xe={en:{common:{entity_unavailable:`Entity not available: {entity}`},empty:{no_frames:`No frames archived yet.`,first_soon:`The first one appears at the next capture.`,frame_failed:`This frame could not be loaded.`,index_failed:`Could not load the timeline.`},badge:{live:`LIVE`,gap:`NO IMAGE`},controls:{play:`Play`,pause:`Pause`,previous:`Previous frame`,next:`Next frame`,speed:`Playback speed {v}x`,now:`Jump to now`,previous_day:`Previous day`,next_day:`Next day`,day:`Day`,fullscreen_close:`Close full screen`,loop_on:`Repeat the day`,loop_off:`Stop at the end of the day`},track:{label:`Timeline position`},spark:{range:`Range {v}`,flat:`No change`},error:{no_camera:`You need to pick a camera in the card configuration.`},editor:{camera_entity:`Camera`,title:`Title`,show_dayticks:`Show day markers`,show_graph:`Show graphs`,show_sun:`Mark night`,autoplay:`Play automatically`,speed:`Speed`,graph_hours:`Graph window`,overlay_right_hint:`Values shown over the image are read at the moment you scrub to, not the current ones.`,overlay_left_hint:`A second block on the other side of the picture. Leave it empty for one block on the right.`,add_entity:`Add entity`,entity:`Entity`,name:`Label`,unit:`Unit`,decimals:`Decimals`,color:`Colour`,graph:`Graph`,move_up:`Move up`,move_down:`Move down`,remove:`Remove`,helper:{camera_entity:`Only cameras created by this integration have an archive to scrub.`,graph_hours:`How much history the sparkline shows around the playhead.`,autoplay:`Ignored when your system asks for reduced motion.`,deflicker:`Evens out cloud-driven brightness jumps during playback. 0 turns it off.`,overlay_title:`Shown above the readings. Leave empty for no heading.`,overlay_title_left:`Shown above the readings. Leave empty for no heading.`,show_sun:`Shades the hours between sunset and sunrise on the timeline and the graphs, using your Home Assistant location.`,show_export:`Adds an export button to the player bar. The video is rendered by Home Assistant and saved to the media folder.`,day_timeline:`The scrubber covers the chosen day, with a date picker and day arrows. Off: one scrubber across the whole archive.`,loop:`At the end of the day (or the archive) playback starts again from its first frame.`,tap_fullscreen:`Off: a tap on the picture opens the camera's dialog.`,show_name:`Shown when no title is set.`},deflicker:`Smooth brightness`,show_icon:`Show icon`,overlay_title:`Heading`,overlay_title_left:`Heading`,show_export:`Offer video export`,groups:{right:`Readings on the right`,left:`Readings on the left`,graphs:`Graphs`,timeline:`Timeline`,playback:`Playback`},summary:{values_none:`No readings`,values_one:`1 reading`,values_many:`{v} readings`,graph_window:`{v} h of history`,hidden:`Hidden`,day_marks:`Day markers`,nights:`Nights shaded`,no_marks:`No markers`,autoplay:`Plays automatically`,export_on:`Video export`,export_off:`No video export`,one_day:`One day`,whole_archive:`Whole archive`,loops:`Loops`},new_entity:`New entity`,color_default:`Theme accent colour`,color_reset:`Use default colour`,row_helper:{show_icon:`Uses the entity's own icon from Home Assistant.`,graph_hours:`Follows the card's graph window unless you change it.`},day_timeline:`One day at a time`,loop:`Loop`,tap_fullscreen:`Tap for full screen`,title_size:`Title size`,show_name:`Show the camera name`,sizes:{small:`Small`,medium:`Medium`,large:`Large`}},actions:{show_camera:`Show camera details`,show_entity:`Show details for {v}`,hide_readings:`Hide readings`,show_readings:`Show readings`,show_fullscreen:`Show full screen`},export:{open:`Export video`,close:`Close export`,from:`From`,to:`To`,start_here:`Start at this frame`,end_here:`End at this frame`,preset_hours:`Last {v} h`,preset_days:`Last {v} d`,preset_all:`Everything`,fps:`Frames per second`,timestamp:`Date and time`,readings:`Sensor readings`,summary_empty:`No frames in this range.`,start:`Export`,cancel:`Cancel`,preparing:`Preparing…`,running:`Encoding frame {done} of {total}`,done:`Video ready`,saved:`Saved as {v}`,watch:`Watch`,download:`Download`,player:`Exported video`,close_video:`Close video`,cancelled:`Export cancelled.`,band:`Range selected for export`,error:{export_running:`An export is already running for this camera.`,export_no_frames:`There are no frames in that range.`,export_bad_range:`The end of the range is before its start.`,export_cancelled:`Export cancelled.`,export_low_disk:`There is not enough free space in the media folder.`,export_ffmpeg_missing:`ffmpeg was not found on this Home Assistant, so the video could not be encoded.`,export_ffmpeg_failed:`ffmpeg could not encode the video. The Home Assistant log has the details.`,export_failed:`The export failed. The Home Assistant log has the details.`,entry_not_loaded:`This camera is not loaded right now. Try again once it has started.`,unknown:`The export could not be started.`},size:`Size`,size_value:`{v} % of the width`,position:`Position`,block_left:`Left block`,block_right:`Right block`,positions:{left:`Left`,right:`Right`,top:`Top`,bottom:`Bottom`},folder:`Videos are saved in {v}`,browse:`Open in media browser`,every:`Frames used`,every_all:`All`,every_n:`1 in {v}`,every_hint:`The timelapse runs faster, the video gets shorter and the file smaller.`,format:`Format`,aspects:{native:`As camera`,"16_9":`Landscape`,"9_16":`Portrait`,"1_1":`Square`},format_native:`The video keeps the camera's shape.`,format_same:`Matches the camera's shape, so nothing is cropped.`,format_crop:`Only the camera picture is cropped. The date and readings are laid out again in the new shape. Drag the frame in the picture to move the crop.`,crop:`Crop position`,crop_center:`Center`,crop_middle:`Middle`,soft_crop:`This crop is only {v} pixels and looks soft on a phone. For a sharper video, pick a larger width under “Resize to” in the camera's settings.`,sizes_hint:`This format keeps its own sizes, so the readings stay legible on a phone.`,frames:`Frames`,length:`Length`,file_size:`File size`,about:`about {v}`,size_estimate:`Estimated: between {low} and {high}. A lot of movement in the picture makes the file larger.`,low_disk:`Only {v} is free in the media folder. Choose a shorter range or fewer frames.`}},de:{common:{entity_unavailable:`Entität nicht verfügbar: {entity}`},empty:{no_frames:`Noch keine Bilder gespeichert.`,first_soon:`Das erste erscheint bei der nächsten Aufnahme.`,frame_failed:`Dieses Bild konnte nicht geladen werden.`,index_failed:`Die Zeitleiste konnte nicht geladen werden.`},badge:{live:`LIVE`,gap:`KEIN BILD`},controls:{play:`Abspielen`,pause:`Pause`,previous:`Vorheriges Bild`,next:`Nächstes Bild`,speed:`Wiedergabegeschwindigkeit {v}x`,now:`Zur Gegenwart springen`,previous_day:`Vorheriger Tag`,next_day:`Nächster Tag`,day:`Tag`,fullscreen_close:`Vollbild schließen`,loop_on:`Tag wiederholen`,loop_off:`Am Ende des Tages anhalten`},track:{label:`Position auf der Zeitleiste`},spark:{range:`Spanne {v}`,flat:`Unverändert`},error:{no_camera:`Bitte wähle in der Kartenkonfiguration eine Kamera aus.`},editor:{camera_entity:`Kamera`,title:`Titel`,show_dayticks:`Tagesmarkierungen anzeigen`,show_graph:`Diagramme anzeigen`,show_sun:`Nacht markieren`,autoplay:`Automatisch abspielen`,speed:`Geschwindigkeit`,graph_hours:`Diagramm-Zeitraum`,overlay_right_hint:`Die Werte über dem Bild gehören zu dem Zeitpunkt, zu dem du scrollst – nicht zur Gegenwart.`,overlay_left_hint:`Ein zweiter Block auf der anderen Seite des Bildes. Leer lassen, dann bleibt es bei einem Block rechts.`,add_entity:`Entität hinzufügen`,entity:`Entität`,name:`Bezeichnung`,unit:`Einheit`,decimals:`Nachkommastellen`,color:`Farbe`,graph:`Diagramm`,move_up:`Nach oben`,move_down:`Nach unten`,remove:`Entfernen`,helper:{camera_entity:`Nur Kameras dieser Integration haben ein Archiv zum Durchblättern.`,graph_hours:`Wie viel Verlauf die Sparkline rund um die Position zeigt.`,autoplay:`Wird ignoriert, wenn dein System reduzierte Bewegung anfordert.`,deflicker:`Gleicht wolkenbedingte Helligkeitssprünge bei der Wiedergabe aus. 0 schaltet es ab.`,overlay_title:`Wird über den Messwerten angezeigt. Leer lassen für keine Überschrift.`,overlay_title_left:`Wird über den Messwerten angezeigt. Leer lassen für keine Überschrift.`,show_sun:`Hinterlegt die Stunden zwischen Sonnenuntergang und Sonnenaufgang in der Zeitleiste und in den Diagrammen, nach dem Standort deines Home Assistant.`,show_export:`Fügt der Wiedergabeleiste eine Export-Schaltfläche hinzu. Das Video wird von Home Assistant gerendert und im Medienordner gespeichert.`,day_timeline:`Der Zeitregler umfasst den gewählten Tag, mit Datumsauswahl und Tagespfeilen. Aus: ein Zeitregler über das ganze Archiv.`,loop:`Am Ende des Tages (oder des Archivs) beginnt die Wiedergabe wieder beim ersten Bild.`,tap_fullscreen:`Aus: Antippen des Bildes öffnet den Dialog der Kamera.`,show_name:`Wird gezeigt, wenn kein Titel gesetzt ist.`},deflicker:`Helligkeit glätten`,show_icon:`Symbol anzeigen`,overlay_title:`Überschrift`,overlay_title_left:`Überschrift`,show_export:`Videoexport anbieten`,groups:{right:`Messwerte rechts`,left:`Messwerte links`,graphs:`Diagramme`,timeline:`Zeitleiste`,playback:`Wiedergabe`},summary:{values_none:`Keine Werte`,values_one:`1 Wert`,values_many:`{v} Werte`,graph_window:`{v} h Verlauf`,hidden:`Ausgeblendet`,day_marks:`Tagesmarkierungen`,nights:`Nächte markiert`,no_marks:`Ohne Markierungen`,autoplay:`Startet automatisch`,export_on:`Videoexport`,export_off:`Ohne Videoexport`,one_day:`Ein Tag`,whole_archive:`Ganzes Archiv`,loops:`Endlos`},new_entity:`Neue Entität`,color_default:`Akzentfarbe des Designs`,color_reset:`Standardfarbe verwenden`,row_helper:{show_icon:`Verwendet das Symbol der Entität aus Home Assistant.`,graph_hours:`Folgt dem Diagramm-Zeitraum der Karte, solange du ihn hier nicht änderst.`},day_timeline:`Ein Tag auf einmal`,loop:`Endlos abspielen`,tap_fullscreen:`Antippen für Vollbild`,title_size:`Titelgröße`,show_name:`Kameranamen zeigen`,sizes:{small:`Klein`,medium:`Mittel`,large:`Groß`}},actions:{show_camera:`Kameradetails anzeigen`,show_entity:`Details für {v} anzeigen`,hide_readings:`Messwerte ausblenden`,show_readings:`Messwerte einblenden`,show_fullscreen:`Im Vollbild zeigen`},export:{open:`Video exportieren`,close:`Export schließen`,from:`Von`,to:`Bis`,start_here:`Bei diesem Bild beginnen`,end_here:`Bei diesem Bild enden`,preset_hours:`Letzte {v} h`,preset_days:`Letzte {v} T`,preset_all:`Alles`,fps:`Bilder pro Sekunde`,timestamp:`Datum und Uhrzeit`,readings:`Sensorwerte`,summary_empty:`Keine Bilder in diesem Zeitraum.`,start:`Exportieren`,cancel:`Abbrechen`,preparing:`Wird vorbereitet…`,running:`Bild {done} von {total} wird kodiert`,done:`Video fertig`,saved:`Gespeichert als {v}`,watch:`Ansehen`,download:`Herunterladen`,player:`Exportiertes Video`,close_video:`Video schließen`,cancelled:`Export abgebrochen.`,band:`Für den Export gewählter Zeitraum`,error:{export_running:`Für diese Kamera läuft bereits ein Export.`,export_no_frames:`In diesem Zeitraum gibt es keine Bilder.`,export_bad_range:`Das Ende des Zeitraums liegt vor seinem Anfang.`,export_cancelled:`Export abgebrochen.`,export_low_disk:`Im Medienordner ist nicht genug Speicherplatz frei.`,export_ffmpeg_missing:`ffmpeg wurde auf diesem Home Assistant nicht gefunden, daher konnte das Video nicht kodiert werden.`,export_ffmpeg_failed:`ffmpeg konnte das Video nicht kodieren. Details stehen im Home-Assistant-Protokoll.`,export_failed:`Der Export ist fehlgeschlagen. Details stehen im Home-Assistant-Protokoll.`,entry_not_loaded:`Diese Kamera ist gerade nicht geladen. Versuche es erneut, sobald sie gestartet ist.`,unknown:`Der Export konnte nicht gestartet werden.`},size:`Größe`,size_value:`{v} % der Breite`,position:`Position`,block_left:`Linker Block`,block_right:`Rechter Block`,positions:{left:`Links`,right:`Rechts`,top:`Oben`,bottom:`Unten`},folder:`Videos werden gespeichert in {v}`,browse:`Im Medienbrowser öffnen`,every:`Verwendete Bilder`,every_all:`Alle`,every_n:`Jedes {v}.`,every_hint:`Der Zeitraffer läuft schneller, das Video wird kürzer und die Datei kleiner.`,format:`Format`,aspects:{native:`Wie Kamera`,"16_9":`Querformat`,"9_16":`Hochformat`,"1_1":`Quadrat`},format_native:`Das Video behält das Format der Kamera.`,format_same:`Entspricht dem Format der Kamera, es wird nichts zugeschnitten.`,format_crop:`Nur das Kamerabild wird zugeschnitten. Datum und Sensorwerte ordnen sich im neuen Format neu an. Zieh den Rahmen im Bild, um den Ausschnitt zu verschieben.`,crop:`Bildausschnitt`,crop_center:`Zentrieren`,crop_middle:`Mitte`,soft_crop:`Dieser Ausschnitt hat nur {v} Pixel und wirkt am Handy unscharf. Für schärfere Videos wähle in den Einstellungen der Kamera unter „Verkleinern auf“ eine größere Breite.`,sizes_hint:`Dieses Format merkt sich eigene Größen, damit die Werte auch am Handy lesbar bleiben.`,frames:`Bilder`,length:`Länge`,file_size:`Dateigröße`,about:`etwa {v}`,size_estimate:`Geschätzt: zwischen {low} und {high}. Viel Bewegung im Bild macht die Datei größer.`,low_disk:`Im Medienordner sind nur {v} frei. Wähle einen kürzeren Zeitraum oder weniger Bilder.`}}};function Ze(e,t){let n=e.split(`.`).reduce((e,t)=>{if(e&&typeof e==`object`&&t in e)return e[t]},t);return typeof n==`string`?n:void 0}function U(e,t,n=``,r=``){let i=Xe[(t??`en`).toLowerCase().split(/[-_]/)[0]??`en`]??Xe.en??{},a=Xe.en??{},o=Ze(e,i);return o===void 0&&(o=Ze(e,a)),o===void 0&&(o=e),n!==``&&r!==``&&(o=o.replace(n,r)),o}function W(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var Qe=e=>e===`right`||e===`left`,G=class extends I{constructor(...e){super(...e),this.open=/* @__PURE__ */ new Set,this.panels=customElements.get(`ha-expansion-panel`)!==void 0,this.accent=`#03a9f4`,this.t=(e,t)=>{let n=U(e,this.uiLanguage);return t===void 0?n:n.replace(`{v}`,t)},this.computeLabel=e=>{let t=this.hass?.localize?.(`ui.panel.lovelace.editor.card.generic.${e.name}`);if(t)return t;let n=this.t(`editor.${e.name}`);return n.startsWith(`editor.`)?e.name:n},this.helperFrom=e=>t=>{let n=`${e}.${t.name}`,r=this.t(n);return r===n?void 0:r},this.computeHelper=this.helperFrom(`editor.helper`),this.computeRowHelper=this.helperFrom(`editor.row_helper`)}static{this.styles=Ie}setConfig(e){this.config=e}firstUpdated(){let e=getComputedStyle(this).getPropertyValue(`--primary-color`).trim();/^#[0-9a-f]{6}$/i.test(e)&&(this.accent=e)}connectedCallback(){super.connectedCallback(),this.panels||customElements.whenDefined(`ha-expansion-panel`).then(()=>{this.panels=!0})}get uiLanguage(){return this.hass?.locale?.language??this.hass?.language??`en`}emit(e){this.dispatchEvent(new CustomEvent(`config-changed`,{detail:{config:e},bubbles:!0,composed:!0}))}applyChanges(e){let t=Ve({...this.config,...e});this.config=t,this.emit(t)}renderForm(e){let t=V(this.config),n=e.filter(e=>!e.visible||e.visible(t));if(n.length===0)return N;let r=Object.fromEntries(n.map(e=>[e.name,t[e.name]])),i=n.map(({name:e,selector:t,required:n})=>({name:e,selector:this.localiseSelector(t),required:n}));return j`<ha-form
      .hass=${this.hass}
      .data=${r}
      .schema=${i}
      .computeLabel=${this.computeLabel}
      .computeHelper=${this.computeHelper}
      @value-changed=${e=>{e.stopPropagation();let t=e.detail.value,i=Object.fromEntries(n.filter(e=>t[e.name]!==r[e.name]).map(e=>[e.name,t[e.name]]));Object.keys(i).length>0&&this.applyChanges(i)}}
    ></ha-form>`}localiseSelector(e){let t=e.select;return t?.options?{...e,select:{...t,options:t.options.map(e=>({...e,label:e.label.startsWith(`editor.`)?this.t(e.label):e.label}))}}:e}renderGroup(e){return j`<ha-expansion-panel
      outlined
      .header=${this.t(`editor.groups.${e.id}`)}
      .secondary=${Ye(e.id,this.config,this.t)}
      @expanded-will-change=${t=>{t.stopPropagation();let n=new Set(this.open);t.detail.expanded?n.add(e.id):n.delete(e.id),this.open=n}}
    >
      <ha-icon slot="leading-icon" icon=${e.icon}></ha-icon>
      ${this.open.has(e.id)?this.renderGroupBody(e.id):N}
    </ha-expansion-panel>`}renderGroupBody(e){return Qe(e)?this.renderReadings(e):j`<div class="ed-body">${this.renderForm(qe[e])}</div>`}renderFallback(){let e=Ke.filter(e=>!Qe(e.id)),t=V(this.config);return j`
      ${[`right`,`left`].map(e=>j`<div class="ed-fallback">
          <h4>${this.t(`editor.groups.${e}`)}</h4>
          ${this.renderReadings(e)}
        </div>`)}
      <ha-form
        .hass=${this.hass}
        .data=${t}
        .schema=${e.map(e=>({type:`expandable`,name:e.id,icon:e.icon,flatten:!0,schema:qe[e.id].filter(e=>!e.visible||e.visible(t)).map(({name:e,selector:t})=>({name:e,selector:t}))}))}
        .computeLabel=${e=>Ke.some(t=>t.id===e.name)?this.t(`editor.groups.${e.name}`):this.computeLabel(e)}
        .computeHelper=${this.computeHelper}
        @value-changed=${e=>{e.stopPropagation(),this.applyChanges(e.detail.value)}}
      ></ha-form>
    `}rows(e){return this.config?.[H[e].rows]??[]}isFocused(e,t){return this.openRow?.side===e&&this.openRow.index===t}toggleFocus(e,t){this.openRow=this.isFocused(e,t)?void 0:{side:e,index:t}}saveRows(e,t){this.applyChanges({[H[e].rows]:t})}addRow(e){let t=this.rows(e);this.saveRows(e,[...t,{entity:``}]),this.openRow={side:e,index:t.length}}removeRow(e,t){this.saveRows(e,this.rows(e).filter((e,n)=>n!==t)),this.openRow?.side===e&&(this.openRow.index===t?this.openRow=void 0:this.openRow.index>t&&(this.openRow={side:e,index:this.openRow.index-1}))}moveRow(e,t,n){let r=[...this.rows(e)],i=t+n;i<0||i>=r.length||([r[t],r[i]]=[r[i],r[t]],this.saveRows(e,r),this.isFocused(e,t)?this.openRow={side:e,index:i}:this.isFocused(e,i)&&(this.openRow={side:e,index:t}))}patchRow(e,t,n){let r=this.rows(e).map((e,r)=>r===t?{...e,...n}:e);this.applyChanges({[H[e].rows]:r})}renderReadings(e){let t=this.rows(e);return j`<div class="ed-body">
      <p class="ed-hint">${this.t(`editor.overlay_${e}_hint`)}</p>
      ${this.renderForm([{name:H[e].title,selector:{text:{}}}])}
      ${t.length>0?j`<ul class="ed-rows">
            ${t.map((n,r)=>this.renderRow(e,n,r,t.length))}
          </ul>`:N}
      <div>
        <ha-button appearance="plain" @click=${()=>this.addRow(e)}>
          <ha-icon icon="mdi:plus" slot="icon" aria-hidden="true"></ha-icon>
          ${this.t(`editor.add_entity`)}
        </ha-button>
      </div>
    </div>`}rowTitle(e){let t=e.entity?this.hass?.states[e.entity]?.attributes.friendly_name:void 0;return e.name||t||e.entity||this.t(`editor.new_entity`)}rowSummary(e,t){let n=e.unit??(e.entity?this.hass?.states[e.entity]?.attributes.unit_of_measurement:void 0);return[e.entity&&e.entity!==t?e.entity:null,n||null,e.graph?this.t(`editor.graph`):null].filter(e=>e!==null).join(` · `)}renderRow(e,t,n,r){let i=this.rowTitle(t),a=this.rowSummary(t,i),o=this.isFocused(e,n);return j`<li class="ed-row ${o?`open`:``}">
      <div class="ed-row-head">
        <button
          class="ed-row-main"
          type="button"
          aria-expanded=${o?`true`:`false`}
          @click=${()=>this.toggleFocus(e,n)}
        >
          <span
            class="ed-dot"
            style="background:${t.color??`var(--primary-color)`}"
            aria-hidden="true"
          ></span>
          <span class="ed-row-titles">
            <span class="ed-row-name">${i}</span>
            ${a?j`<span class="ed-row-summary">${a}</span>`:N}
          </span>
          <ha-icon class="ed-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
        </button>
        <ha-icon-button
          .label=${this.t(`editor.move_up`)}
          .disabled=${n===0}
          @click=${()=>this.moveRow(e,n,-1)}
        >
          <ha-icon icon="mdi:arrow-up" aria-hidden="true"></ha-icon>
        </ha-icon-button>
        <ha-icon-button
          .label=${this.t(`editor.move_down`)}
          .disabled=${n===r-1}
          @click=${()=>this.moveRow(e,n,1)}
        >
          <ha-icon icon="mdi:arrow-down" aria-hidden="true"></ha-icon>
        </ha-icon-button>
        <ha-icon-button .label=${this.t(`editor.remove`)} @click=${()=>this.removeRow(e,n)}>
          <ha-icon icon="mdi:delete-outline" aria-hidden="true"></ha-icon>
        </ha-icon-button>
      </div>
      ${o?this.renderRowSettings(e,t,n):N}
    </li>`}renderRowSettings(e,t,n){let r=V(this.config),i={...He(t,r.graph_hours)};return j`<div class="ed-row-body">
      <ha-form
        .hass=${this.hass}
        .data=${i}
        .schema=${Je(t,r)}
        .computeLabel=${this.computeLabel}
        .computeHelper=${this.computeRowHelper}
        @value-changed=${t=>{t.stopPropagation();let r=t.detail.value,a=Object.fromEntries(Object.keys(r).filter(e=>r[e]!==i[e]).map(e=>[e,r[e]]));Object.keys(a).length>0&&this.patchRow(e,n,a)}}
      ></ha-form>
      ${this.renderColor(e,t,n)}
    </div>`}renderColor(e,t,n){let r=t=>this.patchRow(e,n,{color:t.target.value}),i=t.color&&/^#[0-9a-f]{6}$/i.test(t.color)?t.color:this.accent;return j`<div class="ed-color">
      <label class="swatch">
        <input
          type="color"
          aria-label=${`${this.t(`editor.color`)}: ${this.rowTitle(t)}`}
          .value=${i}
          @input=${r}
          @change=${r}
        />
        <span class="ed-color-text">
          <span>${this.t(`editor.color`)}</span>
          <span class="ed-hint">${t.color?t.color:this.t(`editor.color_default`)}</span>
        </span>
      </label>
      ${t.color?j`<ha-button
            appearance="plain"
            @click=${()=>this.patchRow(e,n,{color:void 0})}
          >
            ${this.t(`editor.color_reset`)}
          </ha-button>`:N}
    </div>`}render(){return!this.hass||!this.config?j`${N}`:j`<div class="ed">
      ${this.renderForm(Ge)}
      <div class="ed-groups">
        ${this.panels?Ke.map(e=>this.renderGroup(e)):this.renderFallback()}
      </div>
    </div>`}};W([L({attribute:!1})],G.prototype,`hass`,void 0),W([R()],G.prototype,`config`,void 0),W([R()],G.prototype,`open`,void 0),W([R()],G.prototype,`openRow`,void 0),W([R()],G.prototype,`panels`,void 0),G=W([je(`webcam-timelapse-card-editor`)],G);var $e=class{constructor(e){this.task=e,this.running=!1,this.queued=!1,this.waiters=[]}request(){return new Promise(e=>{this.waiters.push(e),this.running?this.queued=!0:this.drain()})}get busy(){return this.running}async drain(){this.running=!0;try{do{this.queued=!1;let e=this.waiters;this.waiters=[];try{await this.task()}catch{}for(let t of e)t()}while(this.queued)}finally{this.running=!1}}},et=`1.1.1`,tt=`webcam-timelapse-card`,nt=`webcam_timelapse/index`,rt=`webcam_timelapse/luma`,it=`webcam_timelapse/export/start`,at=`webcam_timelapse/export/subscribe`,ot=`webcam_timelapse/export/cancel`,st=`media_source/resolve_media`,ct=/* @__PURE__ */ new Map;function K(e,t){let n=`${e}|${JSON.stringify(t)}`,r=ct.get(n);return r===void 0&&(r=new Intl.DateTimeFormat(e,t),ct.set(n,r)),r}function lt(e,t){return K(`en-CA`,{timeZone:t,year:`numeric`,month:`2-digit`,day:`2-digit`}).format(/* @__PURE__ */ new Date(e*1e3))}function ut(e,t){let n=K(`en-GB`,{timeZone:t,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}).formatToParts(/* @__PURE__ */ new Date(e*1e3)),r=0,i=0,a=0;for(let e of n)e.type===`hour`?r=Number(e.value):e.type===`minute`?i=Number(e.value):e.type===`second`&&(a=Number(e.value));return r===24&&(r=0),r*3600+i*60+a}function dt(e,t,n,r){let i={timeZone:t,day:`2-digit`,month:`2-digit`};return r===`long`&&(i.weekday=`long`),r===`short`&&(i.weekday=`short`),K(n,i).format(/* @__PURE__ */ new Date(e*1e3))}function ft(e){return e>=560?`long`:e>=380?`short`:`date`}function pt(e,t,n){let r=Math.max(1,Math.floor(t/n));return Math.max(1,Math.ceil(e/r))}var mt=21600;function ht(e,t,n,r){let i=[],a=n-1,o=n=>lt(e+n*t,r),s=Math.max(1,Math.floor(mt/t)),c=0,l=o(0);for(;c<a;){let n=Math.min(c+s,a),r=o(n);if(r!==l){let a=c,s=n,u=r;for(;s-a>1;){let e=Math.floor((a+s)/2),t=o(e);t===l?a=e:(s=e,u=t)}i.push({position:s,slot:e+s*t,date:u})}c=n,l=r}return i}function gt(e,t,n,r){if(e.t0===null||e.count===0)return[];let i=ft(r),a=i===`long`?110:i===`short`?78:58,o=ht(e.t0,e.step,e.count,t),s=pt(o.length,r,a),c=Math.max(1,e.count-1);return o.map((e,r)=>{let a=e.date.endsWith(`-01`),o=a||r%s===0;return{position:e.position,left:e.position/c*100,label:o?dt(e.slot,t,n,i):``,isMonthStart:a}})}var _t=[600,900,1800,3600,7200,10800,21600,43200],vt=9,yt=46;function bt(e,t,n){if(e<=0)return null;let r=e/Math.max(2,Math.floor(n/vt));for(let e of _t)if(e>=r&&e>=t)return e;return null}function xt(e,t,n,r){if(e.t0===null||e.count===0)return[];let i=e.t0,a=Math.max(1,e.count-1),o=i+a*e.step,s=bt(o-i,e.step,r);if(s===null)return[];let c=s/(o-i)*r,l=Math.max(1,Math.ceil(yt/c)),u=Math.min(43200,s*l),d=[],f=ut(i,t)%s,p=f===0?i:i+(s-f),m=-1/0;for(let c=0;p<=o&&c<4096;c++){let o=ut(p,t),c=o%s;if(c===0){let s=Math.round((p-i)/e.step),c=s/a*100,l=c/100*r,f=``;o%u===0&&l-m>=yt&&(f=Ct(p,t,n),m=l),d.push({position:s,left:c,label:f})}p+=s-c}return d}function St(e,t,n){return K(n,{timeZone:t,weekday:`short`,day:`2-digit`,month:`2-digit`,hour:`2-digit`,minute:`2-digit`}).format(/* @__PURE__ */ new Date(e*1e3))}function Ct(e,t,n){return K(n,{timeZone:t,hour:`2-digit`,minute:`2-digit`}).format(/* @__PURE__ */ new Date(e*1e3))}function wt(e,t,n){if(e.t0===null||e.count===0)return[];let r=e.t0,i=[{position:0,date:lt(r,n)},...ht(r,e.step,e.count,n)];return i.map((n,r)=>{let a=(i[r+1]?.position??e.count)-1,o=0;for(let e=n.position;e<=a;e++)o+=t[e]??0;return{date:n.date,from:n.position,to:a,frames:o}})}function Tt(e,t){let n=0,r=e.length-1;for(;n<=r;){let i=n+r>>1,a=e[i];if(t<a.from)r=i-1;else if(t>a.to)n=i+1;else return i}return-1}function q(e,t,n){for(let r=t;r>=0&&r<e.length;r+=n)if(e[r].frames>0)return r;return-1}function Et(e,t){let n=e.findIndex(e=>e.date>=t&&e.frames>0);return n>=0?n:q(e,e.length-1,-1)}function J(e,t,n,r){let i=r===1?t:n;for(let a=i;a>=t&&a<=n;a+=r)if(e[a])return a;return null}function Dt(e,t,n){let r=J(e,t,n,1),i=J(e,t,n,-1);return r===null||i===null?null:{first:r,last:i}}function Ot(e,t,n,r,i){let a=J(e,t+Math.max(1,n),r.to,1);if(a!==null)return a;let o=Dt(e,r.from,r.to);return o===null?null:o.last>t?o.last:i?o.first:null}function kt(e,t,n,r,i){if(e.t0===null)return n.from;let a=ut(e.t0+r*e.step,i),o=e=>Math.min(Math.max(e,n.from),n.to),s=n.from;for(let t=0;t<2;t++){let t=ut(e.t0+s*e.step,i);s=o(Math.round(s+(a-t)/e.step))}return J(t,s,n.to,1)??J(t,n.from,s,-1)??n.from}function At(e,t,n){if(e.t0===null)return e;let r=[];for(let[i,a]of e.gaps){let e=Math.max(i,t),o=Math.min(i+a,n+1);o>e&&r.push([e-t,o-e])}return{...e,t0:e.t0+t*e.step,count:n-t+1,gaps:r}}var jt={radius:6,maxGain:1.5};function Mt(e,t=.15){if(e.length===0)return 0;let n=e.toSorted((e,t)=>e-t),r=Math.floor(n.length*t),i=n.length-2*r>=3?n.slice(r,n.length-r):n;return i.reduce((e,t)=>e+t,0)/i.length}function Nt(e,t=jt){let n=new Float32Array(e.length).fill(1),{radius:r,maxGain:i}=t;if(r<1||e.length===0)return n;let a=1/i;for(let t=0;t<e.length;t++){let o=e[t];if(o==null||o<8)continue;let s=Math.max(0,t-r),c=Math.min(e.length-1,t+r),l=[];for(let t=s;t<=c;t++){let n=e[t];n!=null&&n>=8&&l.push(n)}if(l.length<3)continue;let u=Mt(l);n[t]=Math.min(Math.max(u/o,a),i)}return n}function Pt(e){let t=Math.min(Math.max(e,0),100);return t===0?0:Math.max(1,Math.round(t/100*12))}var Ft={base:``,ext:`.webp`,step:600,t0:null,count:0,gaps:[],retention_days:0,online:!0,newest_slot:null};function It(e,t){return e.t0===null||t<0||t>=e.count?null:e.t0+t*e.step}function Lt(e,t){let n=It(e,t);return n===null?null:`${e.base}${n}${e.ext}`}function Rt(e){let t=new Uint8Array(e.count).fill(1);for(let[n,r]of e.gaps){let i=Math.max(0,n),a=Math.min(e.count,n+r);for(let e=i;e<a;e++)t[e]=0}return t}function zt(e,t,n=1){for(let r=t;r>=0&&r<e.length;r+=n)if(e[r])return r;return null}function Bt(e){return e.t0!==null&&e.count>0}var Vt=48,Ht=class{constructor(e,t=Vt){this.fetchFrame=e,this.capacity=t,this.entries=/* @__PURE__ */ new Map}get(e){let t=this.entries.get(e);if(t)return this.entries.delete(e),this.entries.set(e,t),t;let n=this.load(e).then(t=>(t===null&&this.entries.get(e)===n&&this.entries.delete(e),t));return this.entries.set(e,n),this.evict(),n}clear(){for(let e of this.entries.values())Ut(e);this.entries.clear()}async load(e){try{let t=await this.fetchFrame(e);if(t.ok)return URL.createObjectURL(await t.blob())}catch{}return null}evict(){for(let[e,t]of this.entries){if(this.entries.size<=this.capacity)return;this.entries.delete(e),Ut(t)}}};function Ut(e){e.then(e=>{e&&URL.revokeObjectURL(e)})}var Wt=class{constructor(e){this.size=e,this.cursor=0,this.slots=Array.from({length:e},()=>null)}prefetch(e){let t=new Image;t.decoding=`async`,t.fetchPriority=`low`,t.src=e,this.slots[this.cursor]=t,this.cursor=(this.cursor+1)%this.size}clear(){this.slots.fill(null),this.cursor=0}};function Gt(e){return Math.min(Math.max(Math.round(4*e),4),16)}var Kt=500,qt=1e3/33;1e3/Kt;function Jt(e){let t=Math.max(e,0)*2;if(t<=0)return{stride:1,frameDelay:Kt};let n=Math.max(1,Math.round(t/qt));return{stride:n,frameDelay:Math.max(1e3*n/t,33)}}function Yt(e,t,n,r,i){let a=Math.max(1,r),o=i>t+n*a?t:Math.max(i,t),s=[];for(let r=1;r<=n;r++){let n=t+r*a;if(n<=o)continue;let i=zt(e,n);if(i===null)break;i>o&&(s.push(i),o=i)}return s}function Xt(e){return e.currentSrc!==e.requested||!e.complete?`pending`:e.naturalWidth>0?`ready`:`failed`}function Zt(e){return e.configured&&!e.reducedMotion&&!e.alreadyPlaying}function Qt(e,t,n){return n.reducedMotion?0:n.playing?e>4?0:Math.min(120,Math.round(t/2)):120}function $t(e){return e?.trim()||void 0}function en(e){let t=[],n=e?.entities_left??[];n.length>0&&t.push({side:`left`,title:$t(e?.overlay_title_left),entities:n});let r=e?.entities??[];return r.length>0&&t.push({side:`right`,title:$t(e?.overlay_title),entities:r}),t}function tn(e){return en(e).flatMap(e=>e.entities)}var nn=[12,24,30,60],rn=[`left`,`right`,`top`,`bottom`],an={min:10,max:80,step:5,default:30},on={min:5,max:50,step:5,default:15},sn=[`native`,`16:9`,`9:16`,`1:1`],cn={"16:9":16/9,"9:16":9/16,"1:1":1},ln={native:`native`,"16:9":`landscape`,"9:16":`portrait`,"1:1":`square`},un={native:`mdi:camera-outline`,"16:9":`mdi:crop-landscape`,"9:16":`mdi:crop-portrait`,"1:1":`mdi:crop-square`},dn={native:{timestamp:on.default,readings:an.default},"16:9":{timestamp:on.default,readings:an.default},"1:1":{timestamp:20,readings:40},"9:16":{timestamp:30,readings:55}},fn=[1,2,5,10],Y=e=>Math.max(2,e-e%2);function pn(e,t,n){let[r,i]=e;if(t===`native`)return[0,0,r,i];let a=cn[t],o=Math.min(1,Math.max(0,n/100));if(r/i>a){let e=Math.min(Y(mn(i*a)),Y(r)),t=mn((r-e)*o);return[t,0,t+e,Y(i)]}let s=Math.min(Y(mn(r/a)),Y(i)),c=mn((i-s)*o);return[0,c,Y(r),c+s]}function mn(e){let t=Math.floor(e),n=e-t;return n>.5?t+1:n<.5||t%2==0?t:t+1}function hn(e,t){let[n,r,i,a]=pn(e,t,50);return i-n<Y(e[0])?`x`:a-r<Y(e[1])?`y`:null}function gn(e,t,n){let[r,i,a,o]=pn(e,t,n),[s,c]=e;return{left:r/s*100,top:i/c*100,width:(a-r)/s*100,height:(o-i)/c*100}}function _n(e,t,n){let[r,i,a,o]=pn(e,t,n);return[Y(a-r),Y(o-i)]}function vn(e,t){return e<=0?0:Math.ceil(e/Math.max(1,t))}var yn=.1,bn={low:.7,high:1.3};function xn(e,t){let n=e*t[0]*t[1]*yn/8;return{bytes:n,low:n*bn.low,high:n*bn.high}}var Sn=[[`16:9`,16/9],[`4:3`,4/3],[`3:2`,3/2],[`5:4`,5/4],[`1:1`,1],[`21:9`,21/9],[`9:16`,9/16],[`3:4`,3/4]];function Cn(e){let t=e[0]/e[1],n=Sn.find(([,e])=>Math.abs(t/e-1)<.01);return n?n[0]:`${t.toFixed(2)}:1`}var wn=[24,72,168];function Tn(e){return e.t0===null||e.count===0?null:{start:0,end:e.count-1}}function En(e,t){let n=Math.max(0,t-1),r=e=>Math.min(Math.max(Math.round(e),0),n),i=r(e.start),a=r(e.end);return i<=a?{start:i,end:a}:{start:a,end:i}}function Dn(e,t,n){let r=En({start:t,end:t},n).start;return{start:r,end:Math.max(e.end,r)}}function On(e,t,n){let r=En({start:t,end:t},n).end;return{start:Math.min(e.start,r),end:r}}function kn(e,t){let n=Tn(e);if(n===null)return null;let r=Math.round(t*3600/e.step);return{start:Math.max(0,n.end-r),end:n.end}}function An(e,t){return e.count*e.step>t*3600}function jn(e,t){let n=0,r=Math.min(t.end,e.length-1);for(let i=Math.max(0,t.start);i<=r;i++)e[i]&&n++;return n}function Mn(e,t){let n=It(e,t.start),r=It(e,t.end);return n===null||r===null?null:{start:n,end:r}}function Nn(e,t){let n=Math.max(1,t-1);return{left:e.start/n*100,width:(e.end-e.start)/n*100}}function Pn(e){if(!Number.isFinite(e)||e<=0)return`0 s`;if(e<60)return e<10?`${(Math.round(e*10)/10).toString()} s`:`${Math.round(e)} s`;let t=Math.round(e),n=e=>String(e).padStart(2,`0`),r=Math.floor(t/60);return r<60?`${r}:${n(t%60)} min`:`${Math.floor(r/60)}:${n(r%60)}:${n(t%60)} h`}function Fn(e){return`/media-browser/browser/${encodeURIComponent(`,${e}`)}`}function X(e){if(!Number.isFinite(e)||e<=0)return`0 MB`;let t=e/1e6;return t>=1e3?`${(t/1e3).toFixed(1)} GB`:t>=10?`${Math.round(t)} MB`:`${t.toFixed(1)} MB`}function In(e){return!e||e.total<=0?0:Math.min(1,Math.max(0,e.done/e.total))}function Ln(e){let t=/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(e.trim());return t?`#${t.slice(1,4).map(e=>Math.min(255,Number(e)).toString(16).padStart(2,`0`)).join(``)}`:e}function Rn(e,t){return Number.isFinite(e)?Math.min(t.max,Math.max(t.min,Math.round(e))):t.default}function zn(e,t){if(tn(e).length===0)return null;let n=V(e),r=e=>(e??[]).map(e=>e.color?{...e,color:Ln(t(e.color))}:e);return{entities:r(e.entities),entities_left:r(e.entities_left),overlay_title:e.overlay_title??``,overlay_title_left:e.overlay_title_left??``,graph_hours:n.graph_hours,show_graph:n.show_graph,show_sun:n.show_sun,accent_color:Ln(t(`var(--wtl-accent)`))}}function Bn(e,t,n,r,i,a){let o=Mn(t,n);return o===null?null:{entity_id:e.camera_entity,start:o.start,end:o.end,fps:r.fps,deflicker:Math.min(100,Math.max(0,Math.round(V(e).deflicker))),timestamp:r.timestamp,timestamp_size:Rn(r.timestampSize,on),overlay:r.readings?zn(e,a):null,readings_size:Rn(r.readingsSize,an),readings_position:r.positions.right??null,readings_position_left:r.positions.left??null,aspect:ln[r.aspect],crop_position:Math.min(100,Math.max(0,Math.round(r.cropPosition))),every:Math.min(60,Math.max(1,Math.round(r.every))),language:i}}var Vn=/* @__PURE__ */ new Set([`unknown`,`unavailable`,`none`,``]),Hn=/* @__PURE__ */ new Map,Un=/* @__PURE__ */ new Map;function Wn(e){if(typeof e.lu==`number`)return Math.round(e.lu*1e3);let t=e.lu??e.last_updated??e.last_changed;return t?new Date(t).getTime():0}function Gn(e,t){let n=(e.a??e.attributes)?.[t];if(typeof n!=`string`&&typeof n!=`number`)return null;let r=new Date(n).getTime();return Number.isFinite(r)&&r>0?r:null}async function Kn(e,t,n){let r=e?.callWS?.bind(e);if(!r||t.length===0)return/* @__PURE__ */ new Map;let i=n.timeAttributes??{},a=`${t.toSorted().join(`,`)}|${n.days}`,o=Un.get(a);if(o)return o;let s=/* @__PURE__ */ new Date,c=/* @__PURE__ */ new Date(s.getTime()-n.days*864e5),l=Object.keys(i).length>0,u=(async()=>{try{let e=await r({type:`history/history_during_period`,start_time:c.toISOString(),end_time:s.toISOString(),entity_ids:t,minimal_response:!l,no_attributes:!l,significant_changes_only:!0}),n=/* @__PURE__ */ new Map;for(let r of t){let t=i[r],a=(e?.[r]??[]).map(e=>{let n=String(e.s??e.state??``).trim(),r=Vn.has(n.toLowerCase())?NaN:parseFloat(n);return{at:(t?Gn(e,t):null)??Wn(e),value:r}}).filter(e=>Number.isFinite(e.value)&&e.at>0).toSorted((e,t)=>e.at-t.at);n.set(r,a),Hn.set(r,a)}return n}catch{return new Map(t.map(e=>[e,Hn.get(e)??[]]))}finally{Un.delete(a)}})();return Un.set(a,u),u}function qn(e,t,n){if(e.length===0)return null;let r=0,i=e.length-1,a=-1;for(;r<=i;){let n=r+i>>1;e[n].at<=t?(a=n,r=n+1):i=n-1}if(a===-1)return null;let o=e[a];return{value:o.value,at:o.at,stale:t-o.at>n}}function Jn(e){if(!Number.isFinite(e)||e<=0)return 0;let t=e*(1+1e-9),n=10**Math.floor(Math.log10(t)),r=t/n;return(r>=5?5:r>=2?2:1)*n}var Yn=/* @__PURE__ */ new WeakMap;function Xn(e){let t=Yn.get(e);if(t)return t;let n=[];for(let t=1;t<e.length;t++){let r=Math.abs(e[t].value-e[t-1].value);r>0&&n.push(r)}n.sort((e,t)=>e-t);let r=n[Math.floor(n.length*.1)],i={quantum:r===void 0?0:Jn(r),staleAfter:Zn(e)};return Yn.set(e,i),i}function Zn(e,t=54e5){if(e.length<3)return t;let n=[];for(let t=1;t<e.length;t++)n.push(e[t].at-e[t-1].at);n.sort((e,t)=>e-t);let r=n[n.length>>1]??t;return Math.max(r*2,t)}function Qn(e,t,n){let r=n*36e5/2,i=t-r,a=t+r,o=e.filter(e=>e.at>=i&&e.at<=a);if(o[0]?.at===i)return o;let s;for(let t of e){if(t.at>=i)break;s=t}return s?[{at:i,value:s.value},...o]:o}var $n=240,er=44,tr=3;function nr(e){if(!Number.isFinite(e)||e<=0)return 1;let t=10**Math.floor(Math.log10(e)),n=e/t;return(n>5?10:n>2?5:n>1?2:1)*t}function rr(e){if(e.length===0)return 0;let t=1/0,n=-1/0;for(let r of e)r.value<t&&(t=r.value),r.value>n&&(n=r.value);return n-t}function ir(e){let{points:t,at:n,hours:r,color:i,label:a,quantum:o=0,nights:s=[]}=e;if(t.length===0)return null;let c=r*36e5/2,l=n-c,u=n+c,d=u-l||1,f=1/0,p=-1/0;for(let e of t)e.value<f&&(f=e.value),e.value>p&&(p=e.value);let m=p-f,h=(f+p)/2,g=Math.max(4*o,Math.abs(h)*1e-9),_=Math.max(m,g)||1,v=h-_/2,y=h+_/2;if(m>0){let e=nr(_/4);v=Math.floor(v/e)*e,y=Math.ceil(y/e)*e,y>v||(v=h-_/2,y=h+_/2)}let b=y-v||1,x=e=>tr+(e-l)/d*234,ee=e=>41-(e-v)/b*38,S=[];t.forEach((e,t)=>{let n=x(e.at),r=ee(e.value);t===0?S.push(`M ${n.toFixed(1)} ${r.toFixed(1)}`):S.push(`H ${n.toFixed(1)}`,`V ${r.toFixed(1)}`)});let te=t[t.length-1];S.push(`H ${x(u).toFixed(1)}`);let ne=s.map(e=>({left:tr+e.left*234,width:e.width*234})),C=x(n),w=te;for(let e=t.length-1;e>=0;e--)if(t[e].at<=n){w=t[e];break}return he`
    <svg
      class="spark"
      viewBox="0 0 ${$n} ${er}"
      preserveAspectRatio="none"
      role="img"
      aria-label=${a}
    >
      ${ne.map(e=>he`<rect
          class="spark-night"
          x=${e.left.toFixed(1)}
          y="0"
          width=${e.width.toFixed(1)}
          height=${er}
        />`)}
      <path
        d=${S.join(` `)}
        fill="none"
        stroke=${i}
        stroke-width="1.5"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
      <line
        x1=${C.toFixed(1)}
        y1="0"
        x2=${C.toFixed(1)}
        y2=${er}
        stroke="currentColor"
        stroke-width="1"
        opacity="0.5"
        vector-effect="non-scaling-stroke"
      />
      <path
        d="M ${C.toFixed(1)} ${ee(w.value).toFixed(1)} L ${C.toFixed(1)} ${ee(w.value).toFixed(1)}"
        stroke=${i}
        stroke-width="5"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  `}var Z=864e5,ar=2440587.5,or=2451545,Q=Math.PI/180,sr=23.4397,cr=-.833;function lr(e,t,n){let r=2451545.0009-n/360+e,i=ur(r),a=(357.5291+.98560028*(r-or))%360,o=(a+(1.9148*Math.sin(a*Q)+.02*Math.sin(2*a*Q)+3e-4*Math.sin(3*a*Q))+180+102.9372)%360,s=r+.0053*Math.sin(a*Q)-.0069*Math.sin(2*o*Q),c=Math.sin(o*Q)*Math.sin(sr*Q),l=Math.cos(Math.asin(c)),u=(Math.sin(cr*Q)-Math.sin(t*Q)*c)/(Math.cos(t*Q)*l);if(!Number.isFinite(u)||Math.abs(u)>1)return{noon:i,rise:null,set:null,polarNight:u>1};let d=Math.acos(u)/Q;return{noon:i,rise:ur(s-d/360),set:ur(s+d/360),polarNight:!1}}function ur(e){return(e-ar)*Z}function dr(e,t){return Math.round(e/Z+ar-or-9e-4+t/360)}function fr(e,t,n,r){if(!Number.isFinite(e)||!Number.isFinite(t)||t<=e||!Number.isFinite(n)||!Number.isFinite(r)||Math.abs(n)>90)return[];let i=dr(e,r)-1,a=dr(t,r)+1;if(a-i>800)return[];let o=[];for(let e=i;e<=a;e++){let t=lr(e,n,r);if(t.set===null){t.polarNight&&hr(o,t.noon-Z/2,t.noon+Z/2);continue}let i=lr(e+1,n,r);hr(o,t.set,i.rise??i.noon-Z/2)}return gr(o,e,t)}var pr=4/234;function mr(e,t,n,r){let i=t-e;if(!(i>0))return[];let a=fr(e,t,n,r).map(t=>({left:(t.from-e)/i,width:(t.to-t.from)/i}));return a.reduce((e,t)=>Math.max(e,t.width),0)>=pr?a:[]}function hr(e,t,n){if(n<=t)return;let r=e[e.length-1];r&&t<=r.to?r.to=Math.max(r.to,n):e.push({from:t,to:n})}function gr(e,t,n){let r=[];for(let i of e){let e=Math.max(i.from,t),a=Math.min(i.to,n);a>e&&r.push({from:e,to:a})}return r}function _r(e){if(!e)return;let t=e.trim();if(t.startsWith(`/`)||t.startsWith(`https://`))return t}function vr(e){if(!Number.isFinite(e)||e<=0)return`0`;if(e>=100)return Math.round(e).toString();let t=e.toPrecision(2);return t.includes(`.`)?t.replace(/0+$/,``).replace(/\.$/,``):t}function yr(e){return!Number.isFinite(e)||e<=0?``:e<1?`${Math.round(e*60)} min`:e<48?`${Math.round(e)} h`:`${Math.round(e/24)} d`}function br(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var xr=`rz-version-banner-r1`,Sr={en:{update:(e,t)=>`${e} ${t} is installed. Reload the page to finish the update.`,reload:`Reload`,reloading:`Reloading…`,stuck:`The old card is still in the cache. Clear the site data for Home Assistant in your browser, or reset the frontend cache in the app settings.`,hide:`Hide`},de:{update:(e,t)=>`${e} ${t} ist installiert. Lade die Seite neu, um das Update abzuschließen.`,reload:`Neu laden`,reloading:`Wird neu geladen…`,stuck:`Die alte Karte liegt noch im Cache. Lösche im Browser die Websitedaten für Home Assistant oder setze in den App-Einstellungen den Frontend-Cache zurück.`,hide:`Ausblenden`}},Cr=`M21,10.12H14.22L16.96,7.3C14.23,4.6 9.81,4.5 7.08,7.2C4.35,9.91 4.35,14.28 7.08,17C9.81,19.7 14.23,19.7 16.96,17C18.32,15.65 19,14.08 19,12.1H21C21,14.08 20.12,16.65 18.36,18.39C14.85,21.87 9.15,21.87 5.64,18.39C2.14,14.92 2.11,9.28 5.62,5.81C9.13,2.34 14.76,2.34 18.27,5.81L21,3V10.12M12.5,8V12.25L16,14.33L15.28,15.54L11,13V8H12.5Z`,wr=`M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z`,Tr=/* @__PURE__ */ new Set,Er=/* @__PURE__ */ new WeakMap,Dr=/* @__PURE__ */ new WeakMap,Or=/* @__PURE__ */ new WeakMap,kr=/* @__PURE__ */ new WeakSet,Ar=/* @__PURE__ */ new Set,jr=/* @__PURE__ */ new Set,Mr=/* @__PURE__ */ new Set,Nr={},Pr=`rz-version-banner:`;function Fr(e){for(let t of Tr)t(e)}function Ir(e,t){let n=e.get(t);return n||(n=/* @__PURE__ */ new Map,e.set(t,n)),n}async function Lr(e,t){let n=e.callWS;if(typeof n!=`function`)return null;try{let r=(await n.call(e,{type:t}))?.version;return typeof r==`string`&&r!==``?r:null}catch{return null}}function Rr(e,t,n){let r=Ir(Dr,t),i=Or.get(t)??0;r.get(n)!==i&&(r.set(n,i),Lr(e,n).then(e=>{(Or.get(t)??0)===i&&(r.delete(n),Ir(Er,t).set(n,e),Fr({kind:`answer`,key:t,type:n}))}))}function zr(e){if(kr.has(e))return;kr.add(e);let t=e.addEventListener;typeof t==`function`&&t.call(e,`ready`,()=>{Or.set(e,(Or.get(e)??0)+1),Er.get(e)?.clear(),Fr({kind:`reconnect`,key:e})})}function Br(e,t){try{return window.sessionStorage.getItem(`${Pr}${e}:${t}`)===`1`}catch{return!1}}function Vr(e,t){try{window.sessionStorage.setItem(`${Pr}${e}:${t}`,`1`)}catch{}}function Hr(e){try{let t=window.sessionStorage;for(let n=t.length-1;n>=0;--n){let r=t.key(n);r?.startsWith(Pr)&&r.includes(`:${e}@`)&&t.removeItem(r)}}catch{}}async function Ur(){let e=(async()=>{let e=globalThis.caches;if(!e)return;let t=await e.keys();await Promise.all(t.map(t=>e.delete(t)))})().catch(()=>void 0);await Promise.race([e,new Promise(e=>setTimeout(e,2e3))]),window.location.reload()}function Wr(e){return(e?.locale?.language??e?.language??``).toLowerCase().startsWith(`de`)?`de`:`en`}var Gr=class extends I{static{this.properties={domain:{attribute:!1},version:{attribute:!1},name:{attribute:!1},_answer:{state:!0},_busy:{state:!0},_lang:{state:!0}}}constructor(){super(),this._type=``,this._stage=null,this._id=``,this._speaks=``,this._onSignal=e=>{e.kind===`hide`?e.type===this._type&&this.requestUpdate():e.key===this._key&&(e.kind===`reconnect`?this._hass&&Rr(this._hass,e.key,this._type):e.type===this._type&&(this._answer=Er.get(e.key)?.get(e.type)??null))},this._onReload=()=>{!this._busy&&this._id&&(this._busy=!0,jr.add(this._id),Vr(`reload`,this._id),Ur())},this._onHide=()=>{this._id&&(Mr.add(this._id),Vr(`hide`,this._id),Fr({kind:`hide`,type:this._type}))},this.domain=``,this.version=``,this.name=``,this._answer=null,this._busy=!1,this._lang=`en`}get hass(){return this._hass}set hass(e){this._hass=e;let t=Wr(e);t!==this._lang&&(this._lang=t),this._sync()}connectedCallback(){super.connectedCallback(),Tr.add(this._onSignal),this._sync()}disconnectedCallback(){super.disconnectedCallback(),Tr.delete(this._onSignal),this._key=void 0}_sync(){let e=this._hass;if(!e||!this.domain||!this.isConnected)return;let t=e.connection,n=typeof t==`object`&&t?t:Nr,r=`${this.domain}/card_version`;if(n===this._key&&r===this._type)return;this._key=n,this._type=r,zr(n);let i=Er.get(n)?.get(r);i===void 0?Rr(e,n,r):this._answer=i}willUpdate(e){e.has(`domain`)&&this._sync();let t=this._answer;e.has(`_answer`)&&t===this.version&&Hr(this._type),this._stage=this._computeStage(),this._id=this._stage&&t?`${this._type}@${t}`:``;let n=`${this._id}:${this._stage??``}`;this._id&&this._speaks!==n&&!Ar.has(n)&&(Ar.add(n),this._speaks=n),this.hidden=this._stage===null}_computeStage(){let e=this._answer;if(!e||!this._type||e===this.version)return null;let t=`${this._type}@${e}`;return Mr.has(t)||Br(`hide`,t)?null:!jr.has(t)&&Br(`reload`,t)?`stuck`:`update`}render(){let e=this._answer;if(!this._stage||!e)return N;let t=Sr[this._lang],n=this._stage===`stuck`,r=t.reload;n?r=t.hide:this._busy&&(r=t.reloading);let i=this._speaks===`${this._id}:${this._stage}`?`alert`:N;return j`<div class=${n?`banner stuck`:`banner`} lang=${this._lang}>
      <div class="body">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d=${n?wr:Cr}></path>
        </svg>
        <p class="message" role=${i}>${n?t.stuck:t.update(this.name,e)}</p>
      </div>
      <button
        class="action"
        type="button"
        aria-disabled=${this._busy?`true`:N}
        @click=${n?this._onHide:this._onReload}
      >${r}</button>
    </div>`}static{this.styles=o`
    :host {
      display: block;
      container: rz-version-banner / inline-size;
    }
    :host([hidden]) {
      display: none;
    }
    .banner {
      --rz-vb-tint: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
      --rz-vb-mark: color-mix(
        in srgb,
        var(--warning-color, #ffa600) 50%,
        var(--primary-text-color, #212121)
      );
      display: grid;
      grid-template-columns: var(--rz-vb-columns, minmax(0, 1fr) auto);
      align-items: center;
      gap: var(--ha-space-2, 8px) var(--ha-space-3, 12px);
      margin: var(--rz-vb-margin, var(--ha-space-2, 8px));
      padding: var(--rz-vb-padding, var(--ha-space-2, 8px) var(--ha-space-2, 8px) var(--ha-space-2, 8px) var(--ha-space-3, 12px));
      border: 1px solid transparent;
      border-radius: max(4px, calc(var(--ha-card-border-radius, 12px) - var(--ha-space-2, 8px)));
      background-color: var(--card-background-color, #fff);
      background-image: linear-gradient(var(--rz-vb-tint), var(--rz-vb-tint));
      color: var(--primary-text-color, #212121);
      font-size: var(--ha-font-size-m, 14px);
      line-height: 1.43;
    }
    .body {
      display: flex;
      align-items: flex-start;
      gap: var(--ha-space-3, 12px);
      min-inline-size: 0;
    }
    .icon {
      flex: none;
      inline-size: 24px;
      block-size: 24px;
      margin-block: -2px;
      display: var(--rz-vb-icon, block);
      color: var(--rz-vb-mark);
      fill: currentColor;
    }
    .message {
      margin: 0;
      min-inline-size: 0;
      overflow-wrap: break-word;
      hyphens: var(--rz-vb-hyphens, manual);
      text-wrap: pretty;
    }
    .action {
      justify-self: var(--rz-vb-action-align, end);
      min-block-size: 40px;
      margin-inline-start: var(--rz-vb-action-indent, 0);
      padding: var(--rz-vb-action-padding, 0 var(--ha-space-4, 16px));
      border: 1px solid currentColor;
      border-radius: var(--ha-border-radius-pill, 9999px);
      background: transparent;
      color: inherit;
      font: inherit;
      font-weight: var(--ha-font-weight-medium, 500);
      white-space: var(--rz-vb-action-wrap, nowrap);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .action:hover {
      background: color-mix(in srgb, currentColor 8%, transparent);
    }
    .action:active {
      background: color-mix(in srgb, currentColor 16%, transparent);
    }
    .action[aria-disabled="true"] {
      cursor: progress;
    }
    .action:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }
    @container rz-version-banner (inline-size < 400px) {
      .stuck {
        --rz-vb-columns: minmax(0, 1fr);
        --rz-vb-action-align: start;
        --rz-vb-action-indent: calc(24px + var(--ha-space-3, 12px));
      }
    }
    @container rz-version-banner (inline-size < 340px) {
      .banner {
        --rz-vb-columns: minmax(0, 1fr);
        --rz-vb-action-align: start;
        --rz-vb-action-indent: calc(24px + var(--ha-space-3, 12px));
      }
    }
    @container rz-version-banner (inline-size < 180px) {
      .banner {
        --rz-vb-margin: var(--ha-space-1, 4px);
        --rz-vb-padding: var(--ha-space-2, 8px);
        --rz-vb-icon: none;
        --rz-vb-hyphens: auto;
        --rz-vb-action-align: stretch;
        --rz-vb-action-indent: 0px;
        --rz-vb-action-padding: 0 var(--ha-space-2, 8px);
        --rz-vb-action-wrap: normal;
      }
    }
    @media (forced-colors: active) {
      .icon {
        color: CanvasText;
      }
    }
  `}};customElements.get(xr)||customElements.define(xr,Gr);function Kr(e,t){return t.preview||!e?N:j`<rz-version-banner-r1
    .hass=${e}
    .domain=${t.domain}
    .version=${t.version}
    .name=${t.name}
  ></rz-version-banner-r1>`}var qr=B.speed,Jr=80,Yr=1500,Xr=190,Zr=110,Qr=`webcam-timelapse:loop:`;function $r(e){try{let t=window.localStorage.getItem(Qr+e);return t===null?void 0:t===`1`}catch{return}}function ei(e,t){try{window.localStorage.setItem(Qr+e,t?`1`:`0`)}catch{}}var $=class extends I{constructor(...e){super(...e),this.preview=!1,this.index=Ft,this.position=0,this.playing=!1,this.speed=1,this.looping=B.loop,this.trackWidth=600,this.history=/* @__PURE__ */ new Map,this.folded=/* @__PURE__ */ new Set,this.exportOpen=!1,this.exportRange=null,this.exportFps=24,this.exportStamp=!0,this.exportReadings=!0,this.exportAspect=`native`,this.exportCrop=50,this.exportEvery=1,this.exportSizes={...dn},this.frameSize=null,this.exportPositions={},this.exportStatus=null,this.watching=!1,this.exportSubscription=0,this.present=/* @__PURE__ */ new Uint8Array,this.frames=new Ht(e=>this.hass?.fetchWithAuth?.(e)??Promise.reject(/* @__PURE__ */ Error(`No hass`))),this.ring=new Wt(Gt(1)),this.prefetchedThrough=-1,this.useLayerA=!0,this.frameGeneration=0,this.swaps=new $e(()=>this.performSwap()),this.gains=/* @__PURE__ */ new Float32Array,this.autoplayPending=!0,this.playCounter=0,this.lastScrubAt=0,this.visible=!0,this.onScreen=!0,this.onVisibilityChange=()=>{this.visible=document.visibilityState===`visible`,this.reconcilePlayback(),this.visible&&this.refreshIndex()},this.togglePlay=()=>{let{from:e,to:t}=this.window,n=Dt(this.present,e,t);!this.playing&&n!==null&&(this.atLive||this.position>=n.last)&&(this.position=n.first),this.playing=!this.playing,this.reconcilePlayback()},this.toggleLoop=()=>{this.looping=!this.looping,ei(this.config?.camera_entity??``,this.looping)},this.cycleSpeed=()=>{let e=z[(z.indexOf(this.speed)+1)%z.length];this.speed=e??1,this.ring=new Wt(Gt(this.speed)),this.prefetchedThrough=-1},this.onScrub=e=>{this.scrubTo(Number(e.target.value))},this.onScrubCommit=e=>{this.scrubSettle&&window.clearTimeout(this.scrubSettle),this.scrubSettle=void 0,this.pendingPosition=Number(e.target.value),this.loadPendingPosition()},this.jumpToNow=()=>{this.playing=!1,this.stopPlayback(),this.goTo(this.index.count-1)},this.onHandleMove=e=>{let t=this.exportDrag,n=this.exportSelection;if(!t||t.kind===`crop`||n===null||t.track.width<=0)return;let{from:r,to:i}=this.window,a=Math.min(1,Math.max(0,(e.clientX-t.track.left)/t.track.width)),o=r+Math.round(a*(i-r));this.exportRange=t.kind===`start`?Dn(n,o,this.index.count):On(n,o,this.index.count),this.scrubTo(o)},this.onCropDown=e=>{let t=this.exportCropAxis,n=e.currentTarget.parentElement;if(!t||!n||!this.frameSize)return;e.preventDefault(),e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId);let r=n.getBoundingClientRect(),i=gn(this.frameSize,this.exportAspect,this.exportCrop),a=t===`x`?r.width*(1-i.width/100):r.height*(1-i.height/100);this.exportDrag={kind:`crop`,from:t===`x`?e.clientX:e.clientY,crop:this.exportCrop,travel:a,axis:t}},this.onCropMove=e=>{let t=this.exportDrag;if(!t||t.kind!==`crop`||t.travel<=0)return;let n=(t.axis===`x`?e.clientX:e.clientY)-t.from;this.exportCrop=Math.min(100,Math.max(0,Math.round(t.crop+n/t.travel*100)))},this.endExportDrag=e=>{let t=this.exportDrag;this.exportDrag=void 0,t&&(e.type===`pointercancel`&&(t.kind===`crop`?this.exportCrop=t.crop:(this.exportRange=t.before,this.scrubTo(t.position))),t.kind!==`crop`&&this.loadPendingPosition())},this.toggleExport=()=>{this.exportOpen=!this.exportOpen,this.exportError=void 0,this.watching=!1,this.exportOpen?this.subscribeExport():this.unsubscribeExport()},this.openPlayer=()=>{this.playing=!1,this.stopPlayback(),this.watching=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(`.player-close`)?.focus())},this.closePlayer=()=>{this.watching=!1,this.updateComplete.then(()=>this.renderRoot.querySelector(`.export-watch`)?.focus())},this.onPlayerKey=e=>{e.key===`Escape`&&(e.stopPropagation(),this.closePlayer())},this.navigateInApp=e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let t=e.currentTarget.getAttribute(`href`);t&&(e.preventDefault(),history.pushState(null,``,t),window.dispatchEvent(new CustomEvent(`location-changed`,{detail:{replace:!1}})))},this.resolveColor=e=>{let t=document.createElement(`span`);t.style.display=`none`,t.style.color=e,this.renderRoot.appendChild(t);let n=getComputedStyle(t).color;return t.remove(),n||e},this.startExport=async()=>{let e=this.exportSelection;if(!this.hass?.callWS||!this.config||e===null)return;let t=Bn(this.config,this.index,e,{fps:this.exportFps,timestamp:this.exportStamp,timestampSize:this.exportSize.timestamp,readings:this.exportReadings,readingsSize:this.exportSize.readings,positions:this.exportPositions,aspect:this.exportAspect,cropPosition:this.exportCrop,every:this.exportEvery},this.language,this.resolveColor);if(t!==null){this.exportError=void 0;try{this.exportStatus=await this.hass.callWS({type:it,...t})}catch(e){this.exportError=this.exportErrorKey(e)}}},this.cancelExport=async()=>{if(this.hass?.callWS&&this.config)try{await this.hass.callWS({type:ot,entity_id:this.config.camera_entity})}catch(e){this.exportError=this.exportErrorKey(e)}},this.markExportStart=()=>{let e=this.exportSelection;e&&(this.exportRange=Dn(e,this.position,this.index.count))},this.markExportEnd=()=>{let e=this.exportSelection;e&&(this.exportRange=On(e,this.position,this.index.count))},this.onPickDate=e=>{let t=e.target.value;if(!t)return;let n=Et(this.days,t);n>=0&&this.moveToDay(this.days[n])},this.closeFullscreen=()=>{let e=this.fullscreenLayer;e&&(this.fullscreenLayer=void 0,e.remove(),this.renderRoot.querySelector(`.layers`)?.focus())},this.onFullscreenKey=e=>{e.key===`Escape`||e.key===`Enter`||e.key===` `?(e.preventDefault(),this.closeFullscreen()):(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),this.stepBy(e.key===`ArrowLeft`?-1:1))},this.onStageClick=e=>{let t=e.composedPath(),n=t.indexOf(e.currentTarget);(n===-1?t:t.slice(0,n)).some(e=>e instanceof HTMLElement&&(e.classList.contains(`controls`)||e.classList.contains(`player`)||e.classList.contains(`crop-window`)||e.classList.contains(`readout-row`)||e.classList.contains(`readout-fold`)))||this.activatePicture()}}static{this.styles=Ie}setConfig(e){if(!e?.camera_entity)throw Error(U(`error.no_camera`,this.hass?.locale?.language));this.config=V({...e,entities:(e.entities??[]).filter(e=>e?.entity),entities_left:(e.entities_left??[]).filter(e=>e?.entity)}),this.speed=z.includes(this.config.speed)?this.config.speed:qr,this.looping=$r(this.config.camera_entity)??this.config.loop,this.ring=new Wt(Gt(this.speed))}static getConfigElement(){return document.createElement(`webcam-timelapse-card-editor`)}static getStubConfig(e){return{camera_entity:Object.keys(e.states).find(t=>t.startsWith(`camera.`)&&e.entities?.[t]?.platform===`webcam_timelapse`)??``}}getCardSize(){return this.config?.title||this.config?.show_name?11:10}getGridOptions(){return{columns:`full`,rows:`auto`,min_columns:6,min_rows:6}}get _fixedHeight(){return this.layout===`grid`&&typeof(this.config?.grid_options?.rows??this.getGridOptions().rows)==`number`}connectedCallback(){super.connectedCallback(),document.addEventListener(`visibilitychange`,this.onVisibilityChange),this.intersectionObserver=new IntersectionObserver(e=>{this.onScreen=e.some(e=>e.isIntersecting),this.reconcilePlayback()}),this.intersectionObserver.observe(this),this.resizeObserver=new ResizeObserver(e=>{let t=e[0]?.contentRect.width;t&&(this.trackWidth=t-24)}),this.resizeObserver.observe(this),this.exportOpen&&this.subscribeExport(),this.hasUpdated&&this.hass&&this.config&&this.refreshIndex()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`visibilitychange`,this.onVisibilityChange),this.intersectionObserver?.disconnect(),this.resizeObserver?.disconnect(),this.stopPlayback(),this.indexTimer&&window.clearTimeout(this.indexTimer),this.scrubSettle&&window.clearTimeout(this.scrubSettle),this.ring.clear(),this.frames.clear(),this.unsubscribeExport(),this.watching=!1,this.closeFullscreen()}willUpdate(e){e.has(`hass`)&&this.hass&&this.index===Ft&&(this.refreshIndex(),this.refreshHistory())}reconcilePlayback(){this.playing&&this.visible&&this.onScreen?this.startPlayback():this.stopPlayback()}async refreshIndex(){if(this.hass?.callWS&&this.config){try{let e=await this.hass.callWS({type:nt,entity_id:this.config.camera_entity}),t=this.position>=this.index.count-1;this.index=e,this.present=Rt(e),(t||this.position>=e.count)&&(this.position=Math.max(0,e.count-1)),await this.updateComplete,this.startAutoplayIfRequested()||this.swapInFrame(),this.refreshLuma(),this.indexError=void 0}catch(e){this.indexError=e instanceof Error?e.message:`Could not load the timeline.`}this.isConnected&&this.scheduleIndexRefresh()}}async refreshLuma(){let e=Pt(this.config?.deflicker??B.deflicker);if(!this.hass?.callWS||e===0||!this.config)this.gains=/* @__PURE__ */ new Float32Array;else{try{let t=await this.hass.callWS({type:rt,entity_id:this.config.camera_entity});this.gains=Nt(t.luma,{...jt,radius:e})}catch{this.gains=/* @__PURE__ */ new Float32Array}this.requestUpdate()}}async refreshHistory(){let e=tn(this.config);if(!this.hass||e.length===0)return;let t={};for(let n of e)n.time_attribute&&(t[n.entity]=n.time_attribute);let n=Math.max(this.config?.graph_hours??B.graph_hours,...e.map(e=>e.graph_hours??0));this.history=await Kn(this.hass,e.map(e=>e.entity),{days:(this.index.retention_days||14)+1+Math.ceil(n/48),timeAttributes:t})}scheduleIndexRefresh(){this.indexTimer&&window.clearTimeout(this.indexTimer);let e=this.index.step*1e3+Math.random()*15e3;this.indexTimer=window.setTimeout(()=>void this.refreshIndex(),e)}get cadence(){return Jt(this.speed)}get frameDelay(){return this.cadence.frameDelay}get fadeDuration(){return Qt(this.speed,this.frameDelay,{playing:this.playing,reducedMotion:br()})}async runPlayback(e){let t=!1;for(;this.playToken===e&&this.playing;){if(t){let e=Ot(this.present,this.position,this.cadence.stride,this.window,this.looping);if(e===null){this.playing=!1;break}this.position=e}t=!0;let n=performance.now();if(await this.swapInFrame(),this.prefetchAhead(),this.playToken!==e)return;let r=this.frameDelay-(performance.now()-n);r>0&&await new Promise(e=>{window.setTimeout(e,r)})}}startPlayback(){if(this.playToken!==void 0)return;let e=++this.playCounter;this.playToken=e,this.runPlayback(e).finally(()=>{this.playToken===e&&(this.playToken=void 0)})}stopPlayback(){this.playToken=void 0}startAutoplayIfRequested(){return!this.autoplayPending||!Bt(this.index)||(this.autoplayPending=!1,this.preview||!Zt({configured:this.config?.autoplay??B.autoplay,reducedMotion:br(),alreadyPlaying:this.playing}))?!1:(this.togglePlay(),!0)}renderLoopButton(){return j`<ha-icon-button
      class="loop ${this.looping?`on`:``}"
      .label=${this.t(this.looping?`controls.loop_off`:`controls.loop_on`)}
      aria-pressed=${this.looping?`true`:`false`}
      @click=${this.toggleLoop}
    >
      <ha-icon .icon=${this.looping?`mdi:repeat`:`mdi:repeat-off`}></ha-icon>
    </ha-icon-button>`}renderName(){let e=this.config;if(!e)return N;let t=e.show_name?this.hass?.states[e.camera_entity]?.attributes.friendly_name??e.camera_entity:void 0,n=e.title?.trim()||t;return n?j`<div class="name ${e.title_size}" title=${n}>${n}</div>`:N}goTo(e){this.position=Math.min(Math.max(e,0),Math.max(0,this.index.count-1)),this.swapInFrame(),this.prefetchAhead()}swapInFrame(){return this.swaps.request()}async performSwap(){let e=this.position,t=this.frameSources(e);if(t.length===0)return;let n=++this.frameGeneration,r=this.useLayerA?this.layerB:this.layerA;if(!r)return;let i=!1;for(let a of t){let t=a.archived?await this.frames.get(a.url):a.url;if(t===null)continue;let o=new URL(t,document.baseURI).href;r.src=t;try{await r.decode()}catch{}let s=Xt({currentSrc:r.currentSrc,requested:o,complete:r.complete,naturalWidth:r.naturalWidth});if(s===`pending`&&!this.playing&&(await this.awaitLoad(r),s=Xt({currentSrc:r.currentSrc,requested:o,complete:r.complete,naturalWidth:r.naturalWidth})),s!==`failed`){if(s===`pending`)i=!0;else{if(n!==this.frameGeneration)return;this.revealFrame(r,this.useLayerA?this.layerA:this.layerB),this.useLayerA=!this.useLayerA,this.shownSrc=r.src,this.updateFullscreen(),this.noteFrameSize(r.naturalWidth,r.naturalHeight),this.loadedPosition=e,this.frameError=void 0,this.requestUpdate();return}}}n===this.frameGeneration&&(this.playing||i||(this.frameError=t[0]?.url,this.requestUpdate()))}awaitLoad(e){return new Promise(t=>{let n,r=()=>{n!==void 0&&window.clearTimeout(n),e.removeEventListener(`load`,r),e.removeEventListener(`error`,r),t()};e.addEventListener(`load`,r),e.addEventListener(`error`,r),n=window.setTimeout(r,Yr)})}revealFrame(e,t){let n=this.fadeDuration;t&&(t.style.transition=`none`,t.style.opacity=`1`,t.style.zIndex=`1`),e.style.zIndex=`2`,n===0?(e.style.transition=`none`,e.style.opacity=`1`):(e.style.transition=`none`,e.style.opacity=`0`,e.offsetWidth,e.style.transition=`opacity ${n}ms linear`,e.style.opacity=`1`)}frameSources(e){let t=[],n=_r(this.hass?.states[this.config.camera_entity]?.attributes.entity_picture);e>=this.index.count-1&&n&&t.push({url:n,archived:!1});let r=Lt(this.index,e);return r&&t.push({url:r,archived:!0}),t}prefetchAhead(){let e=Yt(this.present,this.position,Gt(this.speed),this.cadence.stride,this.prefetchedThrough);for(let t of e){let e=Lt(this.index,t);e&&this.frames.get(e).then(e=>{e&&this.ring.prefetch(e)}),this.prefetchedThrough=t}}scrubTo(e){this.position=e,this.pendingPosition=e;let t=performance.now();t-this.lastScrubAt>=Jr&&(this.lastScrubAt=t,this.loadPendingPosition()),this.scrubSettle&&window.clearTimeout(this.scrubSettle),this.scrubSettle=window.setTimeout(()=>{this.scrubSettle=void 0,this.loadPendingPosition()},Jr)}loadPendingPosition(){let e=this.pendingPosition;e!==void 0&&e!==this.loadedPosition&&this.goTo(e)}stepBy(e){let t=zt(this.present,this.position+e,e);t!==null&&this.goTo(t)}get exportSelection(){let e=Tn(this.index);return e===null?null:this.exportRange===null?e:En(this.exportRange,this.index.count)}get exportRunning(){return this.exportStatus?.state===`running`}get exportSize(){return this.exportSizes[this.exportAspect]}setExportSize(e,t){this.exportSizes={...this.exportSizes,[this.exportAspect]:{...this.exportSize,[e]:t}}}noteFrameSize(e,t){e<=0||t<=0||(this.frameSize?.[0]!==e||this.frameSize[1]!==t)&&(this.frameSize=[e,t])}get exportCropAxis(){return this.frameSize?hn(this.frameSize,this.exportAspect):null}onHandleDown(e,t){let n=e.currentTarget.parentElement;n&&!this.exportRunning&&(e.preventDefault(),e.currentTarget.setPointerCapture(e.pointerId),this.exportDrag={kind:t,track:n.getBoundingClientRect(),before:this.exportRange,position:this.position})}async subscribeExport(){this.unsubscribeExport();let e=this.hass?.connection;if(!e||!this.config)return;let t=++this.exportSubscription;try{let n=await e.subscribeMessage(e=>{t===this.exportSubscription&&this.onExportStatus(e)},{type:at,entity_id:this.config.camera_entity});if(t!==this.exportSubscription){n();return}this.exportUnsubscribe=n}catch(e){t===this.exportSubscription&&(this.exportError=this.exportErrorKey(e))}}unsubscribeExport(){this.exportSubscription++;let e=this.exportUnsubscribe;this.exportUnsubscribe=void 0,e&&Promise.resolve(e()).catch(()=>void 0)}onExportStatus(e){this.exportStatus=e,e.state!==`done`||!e.result?(this.exportUrl=void 0,this.exportUrlFor=void 0,this.watching=!1):this.resolveExportUrl(e.result.media_content_id)}async resolveExportUrl(e){if(this.exportUrlFor!==e&&this.hass?.callWS){this.exportUrlFor=e,this.exportUrl=void 0;try{let t=await this.hass.callWS({type:st,media_content_id:e});if(this.exportUrlFor!==e)return;this.exportUrl=this.hass.hassUrl?.(t.url)??t.url}catch{}}}renderPlayer(){return!this.watching||!this.exportUrl?N:j`<div class="player" role="group" aria-label=${this.t(`export.player`)} @keydown=${this.onPlayerKey}>
      <video
        src=${this.exportUrl}
        controls
        autoplay
        playsinline
      ></video>
      <ha-icon-button
        class="player-close"
        .label=${this.t(`export.close_video`)}
        @click=${this.closePlayer}
      >
        <ha-icon icon="mdi:close"></ha-icon>
      </ha-icon-button>
    </div>`}exportErrorKey(e){return(typeof e==`object`&&e&&`code`in e?String(e.code):``)||`unknown`}presetExport(e){this.exportRange=e===null?null:kn(this.index,e)}exportErrorText(e,t){let n=this.t(`export.error.${e}`);return n.startsWith(`export.error.`)?t||this.t(`export.error.unknown`):n}get timeZone(){return this.hass?.config?.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get language(){return this.hass?.locale?.language??this.hass?.language??`en`}t(e,t){return t===void 0?U(e,this.language):U(e,this.language,`{v}`,t)}get atLive(){return this.position>=this.index.count-1}get days(){let e=[this.index.t0,this.index.count,this.index.step,JSON.stringify(this.index.gaps),this.timeZone].join(`|`);return this.daysCache?.key!==e&&(this.daysCache={key:e,days:wt(this.index,this.present,this.timeZone)}),this.daysCache.days}get window(){let e={from:0,to:Math.max(0,this.index.count-1)};if(!this.config?.day_timeline)return e;let t=this.days[Tt(this.days,this.position)];return t?{from:t.from,to:t.to}:e}shiftDay(e){let t=this.days,n=q(t,Tt(t,this.position)+e,e);n<0||this.moveToDay(t[n])}moveToDay(e){this.goTo(kt(this.index,this.present,e,this.position,this.timeZone))}openFullscreen(){if(this.fullscreenLayer||!this.shownSrc)return;let e=document.createElement(`div`);e.setAttribute(`role`,`dialog`),e.setAttribute(`aria-modal`,`true`),e.setAttribute(`aria-label`,this.t(`actions.show_fullscreen`)),e.tabIndex=-1,Object.assign(e.style,{position:`fixed`,inset:`0`,zIndex:`9999`,display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,background:`rgba(0, 0, 0, 0.92)`,cursor:`zoom-out`});let t=document.createElement(`img`);t.alt=``,Object.assign(t.style,{maxWidth:`100vw`,maxHeight:`calc(100vh - 40px)`,objectFit:`contain`});let n=document.createElement(`div`);Object.assign(n.style,{color:`#fff`,font:`14px var(--ha-font-family-body, sans-serif)`,padding:`8px`}),e.append(t,n),e.addEventListener(`click`,this.closeFullscreen),e.addEventListener(`keydown`,this.onFullscreenKey),document.body.append(e),this.fullscreenLayer=e,this.updateFullscreen(),e.focus()}updateFullscreen(){let e=this.fullscreenLayer;if(!e||!this.shownSrc)return;let t=e.querySelector(`img`),n=e.querySelector(`div`);if(!t||!n)return;t.src!==this.shownSrc&&(t.src=this.shownSrc),t.style.filter=this.frameFilter;let r=It(this.index,this.position),i=this.config?.camera_entity??``;n.textContent=[this.config?.title??this.hass?.states[i]?.attributes.friendly_name,this.atLive?this.t(`badge.live`):r===null?``:St(r,this.timeZone,this.language)].filter(Boolean).join(` · `)}get onGap(){return this.present.length>0&&!this.present[this.position]}render(){if(!this.config||!this.hass)return j`<ha-card></ha-card>`;let e=this.index.t0===null?null:this.index.t0+this.position*this.index.step;return this.config.camera_entity in this.hass.states?j`
      <ha-card class=${this._fixedHeight?`fixed-height`:``}>
        ${this.renderName()}
        ${Kr(this.hass,{domain:`webcam_timelapse`,version:et,name:`Webcam Timelapse`,preview:this.preview})}
        ${this.renderStage(e)}
        ${this.renderMissingReadouts()}
        ${Bt(this.index)?this.config.day_timeline?j`${this.renderDayRow()}${this.renderTimeRow(e)}`:this.renderTimeline(e):N}
        ${Bt(this.index)&&this.config.show_export&&this.exportOpen?this.renderExport():N}
      </ha-card>
    `:j`
        <ha-card>
          ${this.renderName()}
          ${Kr(this.hass,{domain:`webcam_timelapse`,version:et,name:`Webcam Timelapse`,preview:this.preview})}
          ${this.renderMissing([this.config.camera_entity])}
        </ha-card>
      `}renderMissing(e){return j`
      <div class="warning">
        <ha-alert alert-type="warning">${U(`common.entity_unavailable`,this.language,`{entity}`,e.join(`, `))}</ha-alert>
      </div>
    `}renderMissingReadouts(){if(!this.hass)return N;let e=this.hass.states,t=[...new Set(tn(this.config).map(e=>e.entity).filter(t=>!(t in e)))];return t.length===0?N:this.renderMissing(t)}get frameFilter(){let e=this.gains[this.position]??1,t=[];return e!==1&&t.push(`brightness(${e.toFixed(3)})`),this.onGap&&t.push(`grayscale(0.5)`,`brightness(0.5)`),t.length>0?t.join(` `):`none`}renderStage(e){return Bt(this.index)?j`
      <div
        class="stage"
        style="--wtl-frame-filter:${this.frameFilter}"
        @click=${this.onStageClick}
      >
        <div
          class="layers"
          role="button"
          tabindex="0"
          aria-label=${this.t(this.config?.tap_fullscreen?`actions.show_fullscreen`:`actions.show_camera`)}
          @keydown=${e=>this.onActivateKey(e,this.config.camera_entity)}
        >
          <img class="layer a" alt="" decoding="async" fetchpriority="high" />
          <img class="layer b" alt="" decoding="async" fetchpriority="high" />
        </div>
        ${this.renderCropMask()}
        ${this.frameError?j`<div class="empty">
              <div>${this.t(`empty.frame_failed`)}</div>
              <div class="detail">${this.frameError}</div>
            </div>`:N}
        ${e===null?N:j`<div class="stamp">
              <time datetime=${(/* @__PURE__ */ new Date(e*1e3)).toISOString()}>
                ${St(e,this.timeZone,this.language)}
              </time>
            </div>`}
        ${e===null?N:this.renderReadouts(e)}
        ${this.onGap?j`<div class="badge gap">${this.t(`badge.gap`)}</div>`:this.atLive?j`<div class="badge live">${this.t(`badge.live`)}</div>`:N}
        ${this.config?.day_timeline?N:this.renderControls()}
        ${this.renderPlayer()}
      </div>
    `:j`
        <div class="stage">
          <div class="empty">
            ${this.indexError?j`
                  <div>${this.t(`empty.index_failed`)}</div>
                  <div class="detail">${this.indexError}</div>
                `:j`
                  <div>${this.t(`empty.no_frames`)}</div>
                  <div>${this.t(`empty.first_soon`)}</div>
                `}
          </div>
        </div>
      `}renderReadouts(e){let t=en(this.config);return t.length===0?N:j`<div class="readouts ${t.length>1?`pair`:``}">
      ${t.map(t=>this.renderReadout(e,t))}
    </div>`}renderReadout(e,t){let n=`readout ${t.side===`left`?`left`:``}`;if(this.folded.has(t.side))return j`<div class="${n} folded">
        ${this.renderFoldToggle(t.side,!0)}
      </div>`;let r=t.entities,i=e*1e3,a=r.map(e=>{let t=this.history.get(e.entity)??[],n=Xn(t),r=qn(t,i,n.staleAfter),a=e.name??this.hass?.states[e.entity]?.attributes.friendly_name??e.entity,o=e.unit??this.hass?.states[e.entity]?.attributes.unit_of_measurement??``,s=e.color??`var(--wtl-accent)`,c=r===null?`—`:`${r.value.toFixed(e.decimals??1)}${o?` ${o}`:``}`,l=this.config?We(e,this.config):B.graph_hours,u=e.graph===!0&&this.config?.show_graph===!0,d=u?Qn(t,i,l):[],f=u&&this.config?.show_sun===!0?this.nightsAround(i,l):[],p=u?ir({points:d,at:i,hours:l,color:s,label:`${a} history`,quantum:n.quantum,nights:f}):null,m=p===null?0:rr(d),h=p===null?N:j`<div class="spark-scale">
            <span
              >${m===0?this.t(`spark.flat`):this.t(`spark.range`,`${vr(m)}${o?` ${o}`:``}`)}</span
            >
            <span>${yr(l)}</span>
          </div>`,g=this.hass?.states[e.entity],_=e.show_icon&&g?j`<ha-state-icon
              class="readout-icon"
              style="color:${s}"
              .hass=${this.hass}
              .stateObj=${g}
            ></ha-state-icon>`:N;return j`
        <div
          class="readout-row ${r?.stale?`stale`:``}"
          role="button"
          tabindex="0"
          aria-label=${this.t(`actions.show_entity`,a)}
          @click=${()=>this.fireMoreInfo(e.entity)}
          @keydown=${t=>this.onActivateKey(t,e.entity)}
        >
          ${_}
          <span class="readout-name" style="color:${s}">${a}</span>
          <span class="readout-value">${c}</span>
          ${r===null?N:j`<span class="readout-at"
                >${Ct(Math.round(r.at/1e3),this.timeZone,this.language)}</span
              >`}
        </div>
        ${p?j`<div class="spark-wrap">${p}${h}</div>`:N}
      `});return j`<div class=${n}>
      <div class="readout-head">
        ${t.title?j`<div class="readout-title">${t.title}</div>`:N}
        ${this.renderFoldToggle(t.side,!1)}
      </div>
      ${a}
    </div>`}nightsAround(e,t){let n=t*36e5/2;return this.nightsBetween(e-n,e+n)}nightsBetween(e,t){let n=this.hass?.config?.latitude,r=this.hass?.config?.longitude;if(n===void 0||r===void 0)return[];let i=`${e}|${t}|${n}|${r}`;return this.nightCache?.key!==i&&(this.nightCache={key:i,bands:mr(e,t,n,r)}),this.nightCache.bands}renderFoldToggle(e,t){return j`<ha-icon-button
      class="readout-fold"
      .label=${this.t(t?`actions.show_readings`:`actions.hide_readings`)}
      aria-expanded=${t?`false`:`true`}
      @click=${()=>this.toggleFold(e)}
    >
      <ha-icon icon=${t?`mdi:eye-outline`:`mdi:eye-off-outline`}></ha-icon>
    </ha-icon-button>`}toggleFold(e){let t=new Set(this.folded);t.delete(e)||t.add(e),this.folded=t}fireMoreInfo(e){e&&this.dispatchEvent(new CustomEvent(`hass-more-info`,{detail:{entityId:e},bubbles:!0,composed:!0}))}onActivateKey(e,t){(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),t===this.config?.camera_entity?this.activatePicture():this.fireMoreInfo(t))}activatePicture(){this.config&&(this.config.tap_fullscreen?this.openFullscreen():this.fireMoreInfo(this.config.camera_entity))}renderControls(){return j`
      <div class="controls">
        <ha-icon-button
          class="step"
          .label=${this.t(`controls.previous`)}
          @click=${()=>this.stepBy(-1)}
        >
          <ha-icon icon="mdi:skip-previous"></ha-icon>
        </ha-icon-button>
        <ha-icon-button
          class="play"
          .label=${this.playing?this.t(`controls.pause`):this.t(`controls.play`)}
          @click=${this.togglePlay}
        >
          <ha-icon .icon=${this.playing?`mdi:pause`:`mdi:play`}></ha-icon>
        </ha-icon-button>
        <ha-icon-button class="step" .label=${this.t(`controls.next`)} @click=${()=>this.stepBy(1)}>
          <ha-icon icon="mdi:skip-next"></ha-icon>
        </ha-icon-button>

        <span class="sep" aria-hidden="true"></span>

        <button
          class="speed"
          @click=${this.cycleSpeed}
          aria-label=${this.t(`controls.speed`,String(this.speed))}
        >
          ${this.speed}×
        </button>
        ${this.renderLoopButton()}
        <ha-icon-button .label=${this.t(`controls.now`)} @click=${this.jumpToNow}>
          <ha-icon icon="mdi:update"></ha-icon>
        </ha-icon-button>
        ${this.config?.show_export===!0?j`<ha-icon-button
                .label=${this.t(this.exportOpen?`export.close`:`export.open`)}
                @click=${this.toggleExport}
              >
                <ha-icon .icon=${this.exportOpen?`mdi:close`:`mdi:movie-open-outline`}></ha-icon>
              </ha-icon-button>`:N}
      </div>
    `}renderDayRow(){let e=this.days,t=Tt(e,this.position),n=e[t],r=e[q(e,0,1)],i=e[q(e,e.length-1,-1)];return j`
      <div class="dayrow">
        <ha-icon-button
          class="day-step"
          .label=${this.t(`controls.previous_day`)}
          .disabled=${q(e,t-1,-1)<0}
          @click=${()=>this.shiftDay(-1)}
        >
          <ha-icon icon="mdi:chevron-left"></ha-icon>
        </ha-icon-button>
        <input
          class="date"
          type="date"
          aria-label=${this.t(`controls.day`)}
          .value=${n?.date??``}
          min=${r?.date??``}
          max=${i?.date??``}
          @change=${this.onPickDate}
        />
        <ha-icon-button
          class="day-step"
          .label=${this.t(`controls.next_day`)}
          .disabled=${q(e,t+1,1)<0}
          @click=${()=>this.shiftDay(1)}
        >
          <ha-icon icon="mdi:chevron-right"></ha-icon>
        </ha-icon-button>
        <span class="grow"></span>
        <button
          class="speed"
          @click=${this.cycleSpeed}
          aria-label=${this.t(`controls.speed`,String(this.speed))}
        >
          ${this.speed}×
        </button>
        ${this.renderLoopButton()}
        <button
          class="now ${this.atLive?`on`:``}"
          aria-pressed=${this.atLive?`true`:`false`}
          aria-label=${this.t(`controls.now`)}
          @click=${this.jumpToNow}
        >
          ${this.t(`badge.live`)}
        </button>
        ${this.config?.show_export===!0?j`<ha-icon-button
                class="export-toggle"
                .label=${this.t(this.exportOpen?`export.close`:`export.open`)}
                @click=${this.toggleExport}
              >
                <ha-icon .icon=${this.exportOpen?`mdi:close`:`mdi:movie-open-outline`}></ha-icon>
              </ha-icon-button>`:N}
      </div>
    `}renderTimeRow(e){return j`
      <div class="timerow">
        <ha-icon-button
          class="step"
          .label=${this.t(`controls.previous`)}
          @click=${()=>this.stepBy(-1)}
        >
          <ha-icon icon="mdi:chevron-left"></ha-icon>
        </ha-icon-button>
        <ha-icon-button
          class="play"
          .label=${this.playing?this.t(`controls.pause`):this.t(`controls.play`)}
          @click=${this.togglePlay}
        >
          <ha-icon .icon=${this.playing?`mdi:pause`:`mdi:play`}></ha-icon>
        </ha-icon-button>
        <ha-icon-button class="step" .label=${this.t(`controls.next`)} @click=${()=>this.stepBy(1)}>
          <ha-icon icon="mdi:chevron-right"></ha-icon>
        </ha-icon-button>
        ${this.renderTimeline(e)}
        <span class="clock">
          ${e===null?`–`:Ct(e,this.timeZone,this.language)}
        </span>
      </div>
    `}renderTimeline(e){let{from:t,to:n}=this.window,r=this.config?.day_timeline===!0,i=r?At(this.index,t,n):this.index,a=Math.max(1,i.count-1),o=(this.position-t)/a*100,s=this.config?.show_dayticks===!0,{days:c,times:l}=s?this.rulerFor(i):{days:[],times:[]},u=this.config?.show_sun===!0&&this.index.t0!==null?this.nightsBetween((this.index.t0+t*this.index.step)*1e3,(this.index.t0+(t+a)*this.index.step)*1e3):[];return j`
      <div class="timeline">
        ${s&&!r?j`<div class="band dates" aria-hidden="true">
              ${c.map(e=>e.label?j`<span class="lab date" style="left:${e.left}%"
                      >${e.label}</span
                    >`:N)}
            </div>`:N}

        <div class="track">
          ${u.length>0?j`<div class="nights" aria-hidden="true">
                ${u.map(e=>j`<span
                      class="night"
                      style="left:${(e.left*100).toFixed(3)}%;width:${(e.width*100).toFixed(3)}%"
                    ></span>`)}
              </div>`:N}
          ${this.renderExportBand()}
          ${s?j`<div class="marks" aria-hidden="true">
                ${l.map(e=>j`<span class="mark" style="left:${e.left}%"></span>`)}
                ${c.map(e=>j`<span
                      class="mark ${e.isMonthStart?`month`:`day`}"
                      style="left:${e.left}%"
                    ></span>`)}
              </div>`:N}
          <div class="rail"></div>
        <div class="fill" style="width:${o}%"></div>
        ${i.gaps.map(([e,t])=>j`<div
            class="gap-run"
            style="left:${e/a*100}%;width:${t/a*100}%"
          ></div>`)}
        <input
          type="range"
          min=${t}
          max=${n}
          step="1"
          .value=${String(this.position)}
          aria-label=${this.t(`track.label`)}
          aria-valuetext=${e===null?``:St(e,this.timeZone,this.language)}
          @input=${this.onScrub}
          @change=${this.onScrubCommit}
          />
          ${this.renderExportHandles()}
        </div>

        ${s?j`<div class="band times" aria-hidden="true">
              ${l.map(e=>e.label?j`<span class="lab time" style="left:${e.left}%"
                      >${e.label}</span
                    >`:N)}
            </div>`:N}
      </div>
    `}renderExportBand(){let e=this.exportOpen?this.exportSelection:null;if(e===null)return N;let t=this.bandOnTrack(e);return t===null?N:j`<div
      class="export-band"
      role="img"
      aria-label=${this.t(`export.band`)}
      style="left:${t.left.toFixed(3)}%;width:${t.width.toFixed(3)}%"
    ></div>`}bandOnTrack(e){let{from:t,to:n}=this.window;return e.end<t||e.start>n?null:Nn({start:Math.max(e.start,t)-t,end:Math.min(e.end,n)-t},n-t+1)}renderExport(){return j`<div class="export">${this.renderExportPanel()}</div>`}renderExportPanel(){let e=this.exportSelection;if(e===null)return N;let t=e=>St(this.index.t0+e*this.index.step,this.timeZone,this.language),n=vn(jn(this.present,e),this.exportEvery),r=this.exportRunning,i=tn(this.config).length>0,a=wn.filter(e=>An(this.index,e));return j`
      <div class="export-panel">
        <div class="export-ends">
          <div class="export-end">
            <span class="export-label">${this.t(`export.from`)}</span>
            <span class="export-stamp">${t(e.start)}</span>
            <button
              class="export-chip"
              ?disabled=${r}
              @click=${this.markExportStart}
            >
              ${this.t(`export.start_here`)}
            </button>
          </div>
          <div class="export-end">
            <span class="export-label">${this.t(`export.to`)}</span>
            <span class="export-stamp">${t(e.end)}</span>
            <button
              class="export-chip"
              ?disabled=${r}
              @click=${this.markExportEnd}
            >
              ${this.t(`export.end_here`)}
            </button>
          </div>
        </div>

        ${a.length>0?j`<div class="export-row">
              ${a.map(e=>j`<button
                    class="export-chip"
                    ?disabled=${r}
                    @click=${()=>this.presetExport(e)}
                  >
                    ${e<48?this.t(`export.preset_hours`,String(e)):this.t(`export.preset_days`,String(e/24))}
                  </button>`)}
              <button
                class="export-chip"
                ?disabled=${r}
                @click=${()=>this.presetExport(null)}
              >
                ${this.t(`export.preset_all`)}
              </button>
            </div>`:N}

        <div class="export-row" role="group" aria-label=${this.t(`export.fps`)}>
          <span class="export-label">${this.t(`export.fps`)}</span>
          ${nn.map(e=>j`<button
                class="export-chip"
                aria-pressed=${this.exportFps===e?`true`:`false`}
                ?disabled=${r}
                @click=${()=>{this.exportFps=e}}
              >
                ${e}
              </button>`)}
        </div>

        <div class="export-row" role="group" aria-label=${this.t(`export.every`)}>
          <span class="export-label">${this.t(`export.every`)}</span>
          ${fn.map(e=>j`<button
                class="export-chip"
                aria-pressed=${this.exportEvery===e?`true`:`false`}
                ?disabled=${r}
                @click=${()=>{this.exportEvery=e}}
              >
                ${e===1?this.t(`export.every_all`):this.t(`export.every_n`,String(e))}
              </button>`)}
        </div>
        ${this.exportEvery>1?j`<p class="export-hint">${this.t(`export.every_hint`)}</p>`:N}

        ${this.renderExportFormat(r)}

        ${this.exportAspect===`9:16`||this.exportAspect===`1:1`?j`<p class="export-hint">${this.t(`export.sizes_hint`)}</p>`:N}
        <div class="export-row">
          <label class="export-check">
            <input
              type="checkbox"
              .checked=${this.exportStamp}
              ?disabled=${r}
              @change=${e=>{this.exportStamp=e.target.checked}}
            />
            ${this.t(`export.timestamp`)}
          </label>
          ${this.exportStamp?this.renderExportSize(on,this.exportSize.timestamp,r,e=>{this.setExportSize(`timestamp`,e)}):N}
        </div>
        ${i?j`<div class="export-row">
                <label class="export-check">
                  <input
                    type="checkbox"
                    .checked=${this.exportReadings}
                    ?disabled=${r}
                    @change=${e=>{this.exportReadings=e.target.checked}}
                  />
                  ${this.t(`export.readings`)}
                </label>
                ${this.exportReadings?this.renderExportSize(an,this.exportSize.readings,r,e=>{this.setExportSize(`readings`,e)}):N}
              </div>
              ${this.exportReadings?this.renderExportPositions(r):N}`:N}

        ${this.renderExportSummary(n)}

        ${r?N:j`<div class="export-row">
              <button
                class="export-go"
                ?disabled=${n===0}
                @click=${this.startExport}
              >
                <ha-icon icon="mdi:movie-open-outline"></ha-icon>
                ${this.t(`export.start`)}
              </button>
            </div>`}
        ${this.renderExportStatus()}
        ${this.exportStatus?.folder?j`<div class="export-folder">
              <span>${this.t(`export.folder`,this.exportStatus.folder)}</span>
              ${this.exportStatus.folder_media_id?j`<a
                      class="export-browse"
                      href=${Fn(this.exportStatus.folder_media_id)}
                      @click=${this.navigateInApp}
                      >${this.t(`export.browse`)}</a
                    >`:N}
            </div>`:N}
      </div>
    `}renderExportFormat(e){let t=this.frameSize,n=this.exportCropAxis,r=t?_n(t,this.exportAspect,this.exportCrop):null,i=this.exportAspect===`native`?this.t(`export.format_native`):n===null?this.t(`export.format_same`):this.t(`export.format_crop`),a=n!==null&&r!==null&&Math.min(...r)<720,o=n===`y`?[`top`,`bottom`]:[`left`,`right`];return j`<div class="export-format">
      <span class="export-label" id="export-format-label">${this.t(`export.format`)}</span>
      <div class="export-tiles" role="group" aria-labelledby="export-format-label">
        ${sn.map(n=>j`<button
              class="export-tile"
              aria-pressed=${this.exportAspect===n?`true`:`false`}
              ?disabled=${e}
              @click=${()=>{this.exportAspect=n,this.exportCrop=50}}
            >
              <ha-icon icon=${un[n]} aria-hidden="true"></ha-icon>
              <span>${this.t(`export.aspects.${n===`native`?`native`:n.replace(`:`,`_`)}`)}</span>
              <span class="export-ratio">
                ${n===`native`?t?Cn(t):``:n}
              </span>
            </button>`)}
      </div>
      <p class="export-hint">${i}</p>
      ${n===null?N:j`<div class="export-crop">
            <label class="export-label" for="export-crop">${this.t(`export.crop`)}</label>
            <input
              id="export-crop"
              type="range"
              min="0"
              max="100"
              step="1"
              .value=${String(this.exportCrop)}
              aria-valuetext=${this.exportCrop===50?this.t(`export.crop_middle`):`${this.t(`export.positions.${this.exportCrop<50?o[0]:o[1]}`)}, ${this.exportCrop} %`}
              ?disabled=${e}
              @input=${e=>{this.exportCrop=Number(e.target.value)}}
            />
            <button
              class="export-chip"
              ?disabled=${e||this.exportCrop===50}
              @click=${()=>{this.exportCrop=50}}
            >
              ${this.t(`export.crop_center`)}
            </button>
            <span class="export-crop-ends" aria-hidden="true">
              <span>${this.t(`export.positions.${o[0]}`)}</span>
              <span>${this.t(`export.positions.${o[1]}`)}</span>
            </span>
          </div>`}
      ${a&&r?j`<p class="export-note" role="status">
            <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
            <span>${this.t(`export.soft_crop`,`${r[0]} × ${r[1]}`)}</span>
          </p>`:N}
    </div>`}renderExportSummary(e){if(e===0)return j`<div class="export-summary">${this.t(`export.summary_empty`)}</div>`;let t=this.frameSize,n=t?xn(e,_n(t,this.exportAspect,this.exportCrop)):null,r=this.exportStatus?.free_bytes,i=n!==null&&typeof r==`number`&&r-n.high<524288e3;return j`<dl class="export-stats">
        <div>
          <dt>${this.t(`export.frames`)}</dt>
          <dd>${e.toLocaleString(this.language)}</dd>
        </div>
        <div>
          <dt>${this.t(`export.length`)}</dt>
          <dd>${Pn(e/this.exportFps)}</dd>
        </div>
        <div>
          <dt>${this.t(`export.file_size`)}</dt>
          <dd>${n?this.t(`export.about`,X(n.bytes)):`–`}</dd>
        </div>
      </dl>
      ${n?j`<p class="export-hint">
            ${this.t(`export.size_estimate`).replace(`{low}`,X(n.low)).replace(`{high}`,X(n.high))}
          </p>`:N}
      ${i&&typeof r==`number`?j`<p class="export-warning" role="status">
            ${this.t(`export.low_disk`,X(r))}
          </p>`:N}`}renderCropMask(){let e=this.frameSize;if(!this.exportOpen||!e||this.exportCropAxis===null)return N;let t=gn(e,this.exportAspect,this.exportCrop);return j`<div
      class="crop-frame"
      aria-hidden="true"
      style="--wtl-frame-ratio:${(e[0]/e[1]).toFixed(4)}"
    >
      <div
        class="crop-window ${this.exportCropAxis}"
        style="left:${t.left.toFixed(3)}%;top:${t.top.toFixed(3)}%;width:${t.width.toFixed(3)}%;height:${t.height.toFixed(3)}%"
        @pointerdown=${this.onCropDown}
        @pointermove=${this.onCropMove}
        @pointerup=${this.endExportDrag}
        @pointercancel=${this.endExportDrag}
        @click=${e=>e.stopPropagation()}
      ></div>
    </div>`}renderExportHandles(){let e=this.exportOpen?this.exportSelection:null;if(e===null||this.exportRunning)return N;let t=this.bandOnTrack(e);if(t===null)return N;let n=(e,t)=>j`<span
        class="export-handle ${e}"
        aria-hidden="true"
        style="left:${t.toFixed(3)}%"
        @pointerdown=${t=>this.onHandleDown(t,e)}
        @pointermove=${this.onHandleMove}
        @pointerup=${this.endExportDrag}
        @pointercancel=${this.endExportDrag}
      ></span>`;return j`${n(`start`,t.left)}${n(`end`,t.left+t.width)}`}renderExportSize(e,t,n,r){let i=this.t(`export.size_value`,String(t));return j`<label class="export-size">
      <span class="export-label">${this.t(`export.size`)}</span>
      <input
        type="range"
        min=${e.min}
        max=${e.max}
        step=${e.step}
        .value=${String(t)}
        aria-valuetext=${i}
        ?disabled=${n}
        @input=${e=>r(Number(e.target.value))}
      />
      <span class="export-size-value">${i}</span>
    </label>`}renderExportPositions(e){let t=en(this.config);return t.map(n=>{let r=this.exportPositions[n.side]??n.side,i=t.length===1?this.t(`export.position`):n.title??this.t(n.side===`left`?`export.block_left`:`export.block_right`);return j`<div class="export-row" role="group" aria-label=${i}>
        <span class="export-label">${i}</span>
        ${rn.map(t=>j`<button
              class="export-chip"
              aria-pressed=${r===t?`true`:`false`}
              ?disabled=${e}
              @click=${()=>{this.exportPositions={...this.exportPositions,[n.side]:t}}}
            >
              ${this.t(`export.positions.${t}`)}
            </button>`)}
      </div>`})}renderExportStatus(){if(this.exportError)return j`<div class="export-status" role="alert">
        <span class="export-error">${this.exportErrorText(this.exportError)}</span>
      </div>`;let e=this.exportStatus;if(!e||e.state===`idle`)return N;if(e.state===`running`){let t=In(e);return j`<div class="export-status" role="status">
        <span>
          ${e.total>0?this.t(`export.running`).replace(`{done}`,String(e.done)).replace(`{total}`,String(e.total)):this.t(`export.preparing`)}
        </span>
        <div
          class="export-progress"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow=${Math.round(t*100)}
        >
          <span style="width:${(t*100).toFixed(1)}%"></span>
        </div>
        <button class="export-chip" @click=${this.cancelExport}>
          ${this.t(`export.cancel`)}
        </button>
      </div>`}if(e.state===`done`&&e.result){let t=e.result;return j`<div class="export-status" role="status">
        <span>
          ${this.t(`export.done`)} · ${Pn(t.duration)} ·
          ${X(t.size_bytes)}
        </span>
        <span class="detail">${this.t(`export.saved`,t.path)}</span>
        ${this.exportUrl?j`<span class="export-links">
              <button class="export-watch" type="button" @click=${this.openPlayer}>
                <ha-icon icon="mdi:play-circle-outline"></ha-icon>
                ${this.t(`export.watch`)}
              </button>
              <a class="export-download" href=${this.exportUrl} download=${t.file_name}>
                <ha-icon icon="mdi:download"></ha-icon>
                ${this.t(`export.download`)}
              </a>
            </span>`:N}
      </div>`}return e.state===`cancelled`?j`<div class="export-status" role="status">
        <span class="detail">${this.t(`export.cancelled`)}</span>
      </div>`:j`<div class="export-status" role="alert">
      <span class="export-error"
        >${this.exportErrorText(e.error??`unknown`,e.message)}</span
      >
    </div>`}get rulerWidth(){if(!this.config?.day_timeline)return this.trackWidth;let e=this.trackWidth+24<300?Zr:Xr;return Math.max(80,this.trackWidth-e)}rulerFor(e){let t=[e.t0,e.count,e.step,Math.round(this.rulerWidth),this.timeZone,this.language].join(`|`);return this.rulerCache?.key!==t&&(this.rulerCache={key:t,days:gt(e,this.timeZone,this.language,this.rulerWidth),times:xt(e,this.timeZone,this.language,this.rulerWidth)}),this.rulerCache}};W([L({attribute:!1})],$.prototype,`hass`,void 0),W([L({reflect:!0})],$.prototype,`layout`,void 0),W([L({type:Boolean})],$.prototype,`preview`,void 0),W([R()],$.prototype,`config`,void 0),W([R()],$.prototype,`index`,void 0),W([R()],$.prototype,`position`,void 0),W([R()],$.prototype,`playing`,void 0),W([R()],$.prototype,`speed`,void 0),W([R()],$.prototype,`looping`,void 0),W([R()],$.prototype,`trackWidth`,void 0),W([R()],$.prototype,`indexError`,void 0),W([R()],$.prototype,`frameError`,void 0),W([R()],$.prototype,`history`,void 0),W([R()],$.prototype,`folded`,void 0),W([R()],$.prototype,`exportOpen`,void 0),W([R()],$.prototype,`exportRange`,void 0),W([R()],$.prototype,`exportFps`,void 0),W([R()],$.prototype,`exportStamp`,void 0),W([R()],$.prototype,`exportReadings`,void 0),W([R()],$.prototype,`exportAspect`,void 0),W([R()],$.prototype,`exportCrop`,void 0),W([R()],$.prototype,`exportEvery`,void 0),W([R()],$.prototype,`exportSizes`,void 0),W([R()],$.prototype,`frameSize`,void 0),W([R()],$.prototype,`exportPositions`,void 0),W([R()],$.prototype,`exportStatus`,void 0),W([R()],$.prototype,`exportError`,void 0),W([R()],$.prototype,`exportUrl`,void 0),W([R()],$.prototype,`watching`,void 0),W([Fe(`img.layer.a`)],$.prototype,`layerA`,void 0),W([Fe(`img.layer.b`)],$.prototype,`layerB`,void 0),$=W([je(tt)],$);var ti=window;ti.customCards=ti.customCards??[],ti.customCards.push({type:tt,name:`Webcam Timelapse`,description:`Scrub and play back an archived still-image webcam.`,preview:!0,documentationURL:`https://github.com/rolandzeiner/webcam-timelapse`,getEntitySuggestion:(e,t)=>!t.startsWith(`camera.`)||e.entities?.[t]?.platform!==`webcam_timelapse`?null:{config:{type:`custom:${tt}`,camera_entity:t}}});export{$ as WebcamTimelapseCard};