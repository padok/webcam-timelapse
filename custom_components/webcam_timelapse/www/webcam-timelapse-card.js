/*! Webcam Timelapse Card — bundled by Rolldown. Edit sources in src/, then `npm run build`. */
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=/* @__PURE__ */ new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:m}=Object,h=globalThis,g=h.trustedTypes,_=g?g.emptyScript:``,v=h.reactiveElementPolyfillSupport,y=(e,t)=>e,ee={toAttribute(e,t){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
switch(t){case Boolean:e=e?_:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},b=(e,t)=>!l(e,t),te={attribute:!0,type:String,converter:ee,reflect:!1,useDefault:!1,hasChanged:b};Symbol.metadata??=Symbol(`metadata`),h.litPropertyMetadata??=/* @__PURE__ */ new WeakMap;var x=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=te){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??te}static _$Ei(){if(this.hasOwnProperty(y(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(y(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(y(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=/* @__PURE__ */ new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=/* @__PURE__ */ new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=/* @__PURE__ */ new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=/* @__PURE__ */ new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ee:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ee:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??b)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=/* @__PURE__ */ new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=/* @__PURE__ */ new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=/* @__PURE__ */ new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};x.elementStyles=[],x.shadowRootOptions={mode:`open`},x[y(`elementProperties`)]=/* @__PURE__ */ new Map,x[y(`finalized`)]=/* @__PURE__ */ new Map,v?.({ReactiveElement:x}),(h.reactiveElementVersions??=[]).push(`2.1.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var ne=globalThis,re=e=>e,S=ne.trustedTypes,C=S?S.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,ie=`$lit$`,w=`lit$${Math.random().toFixed(9).slice(2)}$`,ae=`?`+w,oe=`<${ae}>`,T=document,E=()=>T.createComment(``),D=e=>e===null||typeof e!=`object`&&typeof e!=`function`,se=Array.isArray,ce=e=>se(e)||typeof e?.[Symbol.iterator]==`function`,le=`[ 	
\f\r]`,O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ue=/-->/g,de=/>/g,k=RegExp(`>|${le}(?:([^\\s"'>=/]+)(${le}*=${le}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),fe=/'/g,pe=/"/g,me=/^(?:script|style|textarea|title)$/i,he=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),A=he(1),ge=he(2),j=Symbol.for(`lit-noChange`),M=Symbol.for(`lit-nothing`),_e=/* @__PURE__ */ new WeakMap,N=T.createTreeWalker(T,129);function ve(e,t){if(!se(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return C===void 0?t:C.createHTML(t)}var ye=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=O;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===O?c[1]===`!--`?o=ue:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=k):(me.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=k):o=de:o===k?c[0]===`>`?(o=i??O,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?k:c[3]===`"`?pe:fe):o===pe||o===fe?o=k:o===ue||o===de?o=O:(o=k,i=void 0);let d=o===k&&e[t+1].startsWith(`/>`)?` `:``;a+=o===O?n+oe:l>=0?(r.push(s),n.slice(0,l)+ie+n.slice(l)+w+d):n+w+(l===-2?t:d)}return[ve(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},be=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=ye(t,n);if(this.el=e.createElement(l,r),N.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=N.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(ie)){let t=u[o++],n=i.getAttribute(e).split(w),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?we:r[1]===`?`?Te:r[1]===`@`?Ee:Ce}),i.removeAttribute(e)}else e.startsWith(w)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(me.test(i.tagName)){let e=i.textContent.split(w),t=e.length-1;if(t>0){i.textContent=S?S.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],E()),N.nextNode(),c.push({type:2,index:++a});i.append(e[t],E())}}}else if(i.nodeType===8){if(i.data===ae)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(w,e+1))!==-1;)c.push({type:7,index:a}),e+=w.length-1}}a++}}static createElement(e,t){let n=T.createElement(`template`);return n.innerHTML=e,n}};function P(e,t,n=e,r){if(t===j)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=D(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=P(e,i._$AS(e,t.values),i,r)),t}var xe=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??T).importNode(t,!0);N.currentNode=r;let i=N.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Se(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new De(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=N.nextNode(),a++)}return N.currentNode=T,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Se=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=M,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=P(this,e,t),D(e)?e===M||e==null||e===``?(this._$AH!==M&&this._$AR(),this._$AH=M):e!==this._$AH&&e!==j&&this._(e):e._$litType$===void 0?e.nodeType===void 0?ce(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==M&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(T.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=be.createElement(ve(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new xe(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=_e.get(e.strings);return t===void 0&&_e.set(e.strings,t=new be(e)),t}k(t){se(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(E()),this.O(E()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=re(e).nextSibling;re(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Ce=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=M,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(/* @__PURE__ */ new String),this.strings=n):this._$AH=M}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=P(this,e,t,0),a=!D(e)||e!==this._$AH&&e!==j,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=P(this,r[n+o],t,o),s===j&&(s=this._$AH[o]),a||=!D(s)||s!==this._$AH[o],s===M?e=M:e!==M&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===M?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},we=class extends Ce{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===M?void 0:e}},Te=class extends Ce{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==M)}},Ee=class extends Ce{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=P(this,e,t,0)??M)===j)return;let n=this._$AH,r=e===M&&n!==M||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==M&&(n===M||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},De=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){P(this,e)}},Oe=ne.litHtmlPolyfillSupport;Oe?.(be,Se),(ne.litHtmlVersions??=[]).push(`3.3.3`);var ke=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Se(t.insertBefore(E(),e),e,void 0,n??{})}return i._$AI(e),i},Ae=globalThis,F=class extends x{constructor(){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=ke(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return j}};F._$litElement$=!0,F.finalized=!0,Ae.litElementHydrateSupport?.({LitElement:F});var je=Ae.litElementPolyfillSupport;je?.({LitElement:F}),(Ae.litElementVersions??=[]).push(`4.2.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var Me=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})},Ne={attribute:!0,type:String,converter:ee,reflect:!1,hasChanged:b},Pe=(e=Ne,t,n)=>{
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=/* @__PURE__ */ new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function I(e){return(t,n)=>typeof n==`object`?Pe(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/function L(e){return I({...e,state:!0,attribute:!1})}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var Fe=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/function Ie(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return Fe(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return Fe(n,r,{get(){return a(this)}})}}var Le=o`:host {
--wtl-accent: var(--primary-color, #03a9f4);
--wtl-surface: var(--card-background-color, #fff);
--wtl-text: var(--primary-text-color, #212121);
--wtl-muted: var(--secondary-text-color, #727272);
--wtl-divider: var(--divider-color, #e0e0e0);
--wtl-gap: var(--error-color, #db4437);
--wtl-radius: var(--ha-card-border-radius, 12px);
--wtl-aspect: 4 / 3;
display: block;
container-type: inline-size;
container-name: wtl-card;
}
:host([layout="grid"]),
:host([layout="panel"]) {
block-size: 100%;
}
:host([layout="grid"]) ha-card,
:host([layout="panel"]) ha-card {
block-size: 100%;
}
ha-card.fixed-height {
display: flex;
flex-direction: column;
}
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
.stage {
position: relative;
width: 100%;
aspect-ratio: var(--wtl-aspect);
background: #000;
overflow: hidden;
container-type: size;
container-name: wtl-stage;
}
.crop-frame {
position: absolute;
inset: 0;
margin: auto;
width: min(100cqw, calc(100cqh * var(--wtl-frame-ratio)));
height: min(100cqh, calc(100cqw / var(--wtl-frame-ratio)));
overflow: hidden;
pointer-events: none;
}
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
.layers {
position: absolute;
inset: 0;
z-index: 0;
overflow: hidden;
cursor: pointer;
}
.layers:focus-visible {
outline: 2px solid var(--wtl-accent);
outline-offset: -2px;
}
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
.stamp,
.badge {
pointer-events: none;
position: absolute;
padding: 4px 8px;
border-radius: 6px;
background: rgba(0, 0, 0, 0.6);
color: #fff;
font-size: var(--ha-font-size-s, 12px);
font-variant-numeric: tabular-nums;
}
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
.readouts {
display: contents;
}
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
box-sizing: border-box;
max-block-size: calc(100% - 48px);
overflow-y: auto;
overscroll-behavior: contain;
scrollbar-width: thin;
scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
}
.readout.left {
right: auto;
left: 8px;
}
.readout.folded {
padding: 2px;
overflow: visible;
}
.readout-head {
display: flex;
align-items: center;
justify-content: flex-end;
gap: 8px;
margin-bottom: 2px;
}
.readout-title {
font-size: var(--ha-font-size-s, 12px);
font-weight: var(--ha-font-weight-medium, 500);
color: rgba(255, 255, 255, 0.95);
flex: 1;
text-align: left;
}
.readout-fold {
flex: none;
color: rgba(255, 255, 255, 0.75);
--ha-icon-button-size: 24px;
--mdc-icon-button-size: 24px;
--ha-icon-button-padding-inline: 0;
--mdc-icon-size: 16px;
}
.readout-head .readout-fold {
margin-block: -4px;
margin-inline-end: -6px;
}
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
line-height: 1.25;
scroll-margin-block: 4px;
}
.readout-icon {
display: block;
--mdc-icon-size: 1.05em;
width: 1.05em;
height: 1.05em;
flex: none;
align-self: center;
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
.spark-night {
fill: currentColor;
opacity: 0.12;
}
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
--ha-icon-button-size: 40px;
--mdc-icon-button-size: 40px;
--mdc-icon-size: 20px;
}
.controls .play {
--ha-icon-button-size: 46px;
--mdc-icon-button-size: 46px;
--mdc-icon-size: 26px;
}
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
--ha-icon-button-size: 36px;
--mdc-icon-button-size: 36px;
--mdc-icon-size: 20px;
}
.grow {
flex: 1;
}
.day-picker {
block-size: 32px;
box-sizing: border-box;
padding: 0 6px;
border: 1px solid var(--wtl-divider);
border-radius: 8px;
background: var(--wtl-surface);
color: var(--wtl-text);
font: inherit;
font-size: var(--ha-font-size-m, 14px);
}
.day-picker:focus-visible,
.now:focus-visible {
outline: 2px solid var(--wtl-accent);
outline-offset: 2px;
}
.dayrow .speed {
min-block-size: 32px;
border: 1px solid var(--wtl-divider);
border-radius: 8px;
}
.dayrow .speed:hover {
background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
}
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
.timerow .timeline {
flex: 1;
min-inline-size: 0;
margin: 4px 6px;
}
.clock {
min-inline-size: 3em;
padding-inline-end: 6px;
text-align: end;
font-size: var(--ha-font-size-m, 14px);
font-variant-numeric: tabular-nums;
}
@container wtl-card (inline-size < 380px) {
.dayrow,
.timerow {
padding: 0 2px;
gap: 0;
}
.dayrow {
padding-top: 6px;
}
.day-picker {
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
.player-close,
.fullscreen-close {
border-radius: 50%;
background: rgba(0, 0, 0, 0.6);
color: #fff;
}
.player-close {
position: absolute;
top: 8px;
right: 8px;
--ha-icon-button-size: 40px;
--mdc-icon-button-size: 40px;
--mdc-icon-size: 20px;
}
.fullscreen-close {
--ha-icon-button-size: 44px;
--mdc-icon-button-size: 44px;
--mdc-icon-size: 24px;
}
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
height: 40px;
}
.nights {
position: absolute;
inset: 0;
pointer-events: none;
}
.night {
position: absolute;
top: 0;
bottom: 0;
background: currentColor;
opacity: 0.07;
}
.export-band {
position: absolute;
top: 50%;
height: 20px;
min-width: 3px;
transform: translateY(-50%);
border-radius: 3px;
background: var(--wtl-accent);
opacity: 0.25;
pointer-events: none;
}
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
font-variant-numeric: tabular-nums;
opacity: 0.7;
}
.lab.date {
bottom: 0;
font-weight: 500;
color: var(--wtl-text);
}
.export {
margin: 0 12px 10px;
font-size: var(--ha-font-size-s, 12px);
}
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
grid-template-columns: minmax(0, 1fr);
gap: 12px;
margin-top: 4px;
padding: 12px;
border: 1px solid var(--wtl-divider);
border-radius: 8px;
color: var(--wtl-text);
}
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
.export-size {
display: inline-flex;
flex-wrap: wrap;
align-items: center;
gap: 8px;
margin-left: 8px;
}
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
.export-size-value {
min-width: 11ch;
color: var(--wtl-muted);
font-variant-numeric: tabular-nums;
}
.export-folder {
display: grid;
gap: 4px;
justify-items: start;
color: var(--wtl-muted);
overflow-wrap: anywhere;
}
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
@container wtl-card (max-width: 700px) {
.readouts.pair {
position: absolute;
top: 8px;
left: 8px;
right: 8px;
display: flex;
flex-direction: column;
align-items: center;
gap: 8px;
max-block-size: calc(100% - 74px);
overflow-y: auto;
overscroll-behavior: contain;
scrollbar-width: thin;
scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
}
.readouts.pair .readout {
position: static;
transform: none;
max-width: 100%;
max-block-size: none;
overflow: visible;
}
.readouts.pair .readout.left {
order: 1;
}
}
@container wtl-card (max-width: 620px) {
.readout {
right: auto;
bottom: auto;
top: 8px;
left: 50%;
transform: translateX(-50%);
max-width: calc(100% - 16px);
max-block-size: calc(100% - 74px);
}
.readout.left {
left: 50%;
}
}
@container wtl-stage (inline-size < 480px) {
.readout,
.readouts.pair {
top: 40px;
max-block-size: calc(100% - 106px);
}
}
@media (forced-colors: active) {
.fill,
.gap-run,
.export-band,
.export-handle,
.crop-window,
.export-progress span {
forced-color-adjust: none;
}
}`,R=[1,2,4,8,16,32,64],z={autoplay:!1,speed:32,show_dayticks:!0,show_graph:!0,show_sun:!1,graph_hours:24,deflicker:50,show_export:!0,title_size:`small`,show_name:!0,day_timeline:!0,loop:!0,tap_fullscreen:!0},Re={decimals:1,show_icon:!1,graph:!1},ze=e=>e==null||e===``;function Be(e,t){let n={};for(let[t,r]of Object.entries(e))ze(r)||(n[t]=r);for(let[e,r]of Object.entries(t))e in n||(n[e]=r);return n}function Ve(e,t){let n={...t},r={};for(let[t,i]of Object.entries(e))ze(i)||t in n&&n[t]===i||(r[t]=i);return r}function B(e){return Be(e,z)}function He(e){let t=e.graph_hours??z.graph_hours,n=Ve(e,z);for(let r of[`entities`,`entities_left`]){let i=e[r];i!==void 0&&(i.length===0?delete n[r]:n[r]=i.map(e=>We(e,t)))}let{type:r,...i}=n;return{type:r,...i}}function Ue(e,t){return Be(e,{...Re,graph_hours:t})}function We(e,t){let{entity:n,...r}=Ve(e,{...Re,graph_hours:t});return{entity:e.entity??``,...r}}function Ge(e,t){return e.graph_hours??t.graph_hours}var Ke=[{name:`camera_entity`,required:!0,selector:{entity:{filter:{domain:`camera`,integration:`webcam_timelapse`}}}},{name:`title`,selector:{text:{}}},{name:`title_size`,selector:{select:{mode:`dropdown`,options:[`small`,`medium`,`large`].map(e=>({value:e,label:`editor.sizes.${e}`}))}}},{name:`show_name`,selector:{boolean:{}}}],qe=[{id:`right`,icon:`mdi:dock-right`},{id:`left`,icon:`mdi:dock-left`},{id:`graphs`,icon:`mdi:chart-line`},{id:`timeline`,icon:`mdi:timeline-clock-outline`},{id:`playback`,icon:`mdi:play-circle-outline`}],Je={graphs:[{name:`show_graph`,selector:{boolean:{}}},{name:`graph_hours`,selector:{number:{min:1,max:336,mode:`slider`,unit_of_measurement:`h`}},visible:e=>e.show_graph}],timeline:[{name:`day_timeline`,selector:{boolean:{}}},{name:`show_dayticks`,selector:{boolean:{}}},{name:`show_sun`,selector:{boolean:{}}}],playback:[{name:`speed`,selector:{select:{mode:`dropdown`,options:R.map(e=>({value:e,label:`${e}x`}))}}},{name:`autoplay`,selector:{boolean:{}}},{name:`loop`,selector:{boolean:{}}},{name:`tap_fullscreen`,selector:{boolean:{}}},{name:`deflicker`,selector:{number:{min:0,max:100,step:5,mode:`slider`}}},{name:`show_export`,selector:{boolean:{}}}]},V={right:{rows:`entities`,title:`overlay_title`},left:{rows:`entities_left`,title:`overlay_title_left`}};function Ye(e,t){return[{name:`entity`,required:!0,selector:{entity:{}}},{type:`grid`,schema:[{name:`name`,selector:{text:{}}},{name:`unit`,selector:{text:{}}}]},{name:`decimals`,selector:{number:{min:0,max:4,mode:`box`}}},{name:`show_icon`,selector:{boolean:{}}},{name:`graph`,selector:{boolean:{}}},...e.graph===!0&&t.show_graph?[{name:`graph_hours`,selector:{number:{min:1,max:8760,mode:`box`,unit_of_measurement:`h`}}}]:[]]}function Xe(e,t,n){let r=B(t);switch(e){case`right`:case`left`:{let t=V[e],i=(r[t.rows]??[]).filter(e=>e.entity),a=i.length===0?n(`editor.summary.values_none`):i.length===1?n(`editor.summary.values_one`):n(`editor.summary.values_many`,String(i.length)),o=r[t.title]?.trim();return i.length>0&&o?`${o} · ${a}`:a}case`graphs`:return r.show_graph?n(`editor.summary.graph_window`,String(r.graph_hours)):n(`editor.summary.hidden`);case`timeline`:{let e=[r.show_dayticks?n(`editor.summary.day_marks`):null,r.show_sun?n(`editor.summary.nights`):null].filter(e=>e!==null);return[r.day_timeline?n(`editor.summary.one_day`):n(`editor.summary.whole_archive`),e.length>0?e.join(` · `):n(`editor.summary.no_marks`)].join(` · `)}case`playback`:return[`${r.speed}x`,r.autoplay?n(`editor.summary.autoplay`):null,r.loop?n(`editor.summary.loops`):null,r.show_export?n(`editor.summary.export_on`):n(`editor.summary.export_off`)].filter(e=>e!==null).join(` · `)}}var Ze={en:{common:{entity_unavailable:`Entity not available: {entity}`},empty:{no_frames:`No frames archived yet.`,first_soon:`The first one appears at the next capture.`,frame_failed:`This frame could not be loaded.`,index_failed:`Could not load the timeline.`},badge:{live:`LIVE`,gap:`NO IMAGE`},controls:{play:`Play`,pause:`Pause`,previous:`Previous frame`,next:`Next frame`,speed:`Playback speed {v}x`,now:`Jump to now`,previous_day:`Previous day`,next_day:`Next day`,day:`Day`,fullscreen_close:`Close full screen`,loop_on:`Repeat the day`,loop_off:`Stop at the end of the day`},track:{label:`Timeline position`},spark:{range:`Range {v}`,flat:`No change`},error:{no_camera:`You need to pick a camera in the card configuration.`},editor:{camera_entity:`Camera`,title:`Title`,show_dayticks:`Show day markers`,show_graph:`Show graphs`,show_sun:`Mark night`,autoplay:`Play automatically`,speed:`Speed`,graph_hours:`Graph window`,overlay_right_hint:`Values shown over the image are read at the moment you scrub to, not the current ones.`,overlay_left_hint:`A second block on the other side of the picture. Leave it empty for one block on the right.`,add_entity:`Add entity`,entity:`Entity`,name:`Label`,unit:`Unit`,decimals:`Decimals`,color:`Colour`,graph:`Graph`,move_up:`Move up`,move_down:`Move down`,remove:`Remove`,helper:{camera_entity:`Only cameras created by this integration have an archive to scrub.`,graph_hours:`How much history the sparkline shows around the playhead.`,autoplay:`Ignored when your system asks for reduced motion.`,deflicker:`Evens out cloud-driven brightness jumps during playback. 0 turns it off.`,overlay_title:`Shown above the readings. Leave empty for no heading.`,overlay_title_left:`Shown above the readings. Leave empty for no heading.`,show_sun:`Shades the hours between sunset and sunrise on the timeline and the graphs, using your Home Assistant location.`,show_export:`Adds an export button to the player bar. The video is rendered by Home Assistant and saved to the media folder.`,day_timeline:`The scrubber covers the chosen day, with a date picker and day arrows. Off: one scrubber across the whole archive.`,loop:`At the end of the day (or the archive) playback starts again from its first frame.`,tap_fullscreen:`Off: a tap on the picture opens the camera's dialog.`,show_name:`Shown when no title is set.`},deflicker:`Smooth brightness`,show_icon:`Show icon`,overlay_title:`Heading`,overlay_title_left:`Heading`,show_export:`Offer video export`,groups:{right:`Readings on the right`,left:`Readings on the left`,graphs:`Graphs`,timeline:`Timeline`,playback:`Playback`},summary:{values_none:`No readings`,values_one:`1 reading`,values_many:`{v} readings`,graph_window:`{v} h of history`,hidden:`Hidden`,day_marks:`Day markers`,nights:`Nights shaded`,no_marks:`No markers`,autoplay:`Plays automatically`,export_on:`Video export`,export_off:`No video export`,one_day:`One day`,whole_archive:`Whole archive`,loops:`Loops`},new_entity:`New entity`,color_default:`Theme accent colour`,color_reset:`Use default colour`,row_helper:{show_icon:`Uses the entity's own icon from Home Assistant.`,graph_hours:`Follows the card's graph window unless you change it.`},day_timeline:`One day at a time`,loop:`Loop`,tap_fullscreen:`Tap for full screen`,title_size:`Title size`,show_name:`Show the camera name`,sizes:{small:`Small`,medium:`Medium`,large:`Large`}},actions:{show_camera:`Show camera details`,show_entity:`Show details for {v}`,hide_readings:`Hide readings`,show_readings:`Show readings`,show_fullscreen:`Show full screen`,close_fullscreen:`Close full screen`},export:{open:`Export video`,close:`Close export`,from:`From`,to:`To`,start_here:`Start at this frame`,end_here:`End at this frame`,preset_hours:`Last {v} h`,preset_days:`Last {v} d`,preset_all:`Everything`,fps:`Frames per second`,timestamp:`Date and time`,readings:`Sensor readings`,summary_empty:`No frames in this range.`,start:`Export`,cancel:`Cancel`,preparing:`Preparing…`,running:`Encoding frame {done} of {total}`,done:`Video ready`,saved:`Saved as {v}`,watch:`Watch`,download:`Download`,player:`Exported video`,close_video:`Close video`,cancelled:`Export cancelled.`,band:`Range selected for export`,error:{export_running:`An export is already running for this camera.`,export_no_frames:`There are no frames in that range.`,export_bad_range:`The end of the range is before its start.`,export_cancelled:`Export cancelled.`,export_low_disk:`There is not enough free space in the media folder.`,export_ffmpeg_missing:`ffmpeg was not found on this Home Assistant, so the video could not be encoded.`,export_ffmpeg_failed:`ffmpeg could not encode the video. The Home Assistant log has the details.`,export_failed:`The export failed. The Home Assistant log has the details.`,entry_not_loaded:`This camera is not loaded right now. Try again once it has started.`,unknown:`The export could not be started.`},size:`Size`,size_value:`{v} % of the width`,position:`Position`,block_left:`Left block`,block_right:`Right block`,positions:{left:`Left`,right:`Right`,top:`Top`,bottom:`Bottom`},folder:`Videos are saved in {v}`,browse:`Open in media browser`,every:`Frames used`,every_all:`All`,every_n:`1 in {v}`,every_hint:`The timelapse runs faster, the video gets shorter and the file smaller.`,format:`Format`,aspects:{native:`As camera`,"16_9":`Landscape`,"9_16":`Portrait`,"1_1":`Square`},format_native:`The video keeps the camera's shape.`,format_same:`Matches the camera's shape, so nothing is cropped.`,format_crop:`Only the camera picture is cropped. The date and readings are laid out again in the new shape. Drag the frame in the picture to move the crop.`,crop:`Crop position`,crop_center:`Center`,crop_middle:`Middle`,soft_crop:`This crop is only {v} pixels and looks soft on a phone. For a sharper video, pick a larger width under “Resize to” in the camera's settings.`,sizes_hint:`This format keeps its own sizes, so the readings stay legible on a phone.`,frames:`Frames`,length:`Length`,file_size:`File size`,about:`about {v}`,size_estimate:`Estimated: between {low} and {high}. A lot of movement in the picture makes the file larger.`,low_disk:`Only {v} is free in the media folder. Choose a shorter range or fewer frames.`}},de:{common:{entity_unavailable:`Entität nicht verfügbar: {entity}`},empty:{no_frames:`Noch keine Bilder gespeichert.`,first_soon:`Das erste erscheint bei der nächsten Aufnahme.`,frame_failed:`Dieses Bild konnte nicht geladen werden.`,index_failed:`Die Zeitleiste konnte nicht geladen werden.`},badge:{live:`LIVE`,gap:`KEIN BILD`},controls:{play:`Abspielen`,pause:`Pause`,previous:`Vorheriges Bild`,next:`Nächstes Bild`,speed:`Wiedergabegeschwindigkeit {v}x`,now:`Zur Gegenwart springen`,previous_day:`Vorheriger Tag`,next_day:`Nächster Tag`,day:`Tag`,fullscreen_close:`Vollbild schließen`,loop_on:`Tag wiederholen`,loop_off:`Am Ende des Tages anhalten`},track:{label:`Position auf der Zeitleiste`},spark:{range:`Spanne {v}`,flat:`Unverändert`},error:{no_camera:`Bitte wähle in der Kartenkonfiguration eine Kamera aus.`},editor:{camera_entity:`Kamera`,title:`Titel`,show_dayticks:`Tagesmarkierungen anzeigen`,show_graph:`Diagramme anzeigen`,show_sun:`Nacht markieren`,autoplay:`Automatisch abspielen`,speed:`Geschwindigkeit`,graph_hours:`Diagramm-Zeitraum`,overlay_right_hint:`Die Werte über dem Bild gehören zu dem Zeitpunkt, zu dem du scrollst – nicht zur Gegenwart.`,overlay_left_hint:`Ein zweiter Block auf der anderen Seite des Bildes. Leer lassen, dann bleibt es bei einem Block rechts.`,add_entity:`Entität hinzufügen`,entity:`Entität`,name:`Bezeichnung`,unit:`Einheit`,decimals:`Nachkommastellen`,color:`Farbe`,graph:`Diagramm`,move_up:`Nach oben`,move_down:`Nach unten`,remove:`Entfernen`,helper:{camera_entity:`Nur Kameras dieser Integration haben ein Archiv zum Durchblättern.`,graph_hours:`Wie viel Verlauf die Sparkline rund um die Position zeigt.`,autoplay:`Wird ignoriert, wenn dein System reduzierte Bewegung anfordert.`,deflicker:`Gleicht wolkenbedingte Helligkeitssprünge bei der Wiedergabe aus. 0 schaltet es ab.`,overlay_title:`Wird über den Messwerten angezeigt. Leer lassen für keine Überschrift.`,overlay_title_left:`Wird über den Messwerten angezeigt. Leer lassen für keine Überschrift.`,show_sun:`Hinterlegt die Stunden zwischen Sonnenuntergang und Sonnenaufgang in der Zeitleiste und in den Diagrammen, nach dem Standort deines Home Assistant.`,show_export:`Fügt der Wiedergabeleiste eine Export-Schaltfläche hinzu. Das Video wird von Home Assistant gerendert und im Medienordner gespeichert.`,day_timeline:`Der Zeitregler umfasst den gewählten Tag, mit Datumsauswahl und Tagespfeilen. Aus: ein Zeitregler über das ganze Archiv.`,loop:`Am Ende des Tages (oder des Archivs) beginnt die Wiedergabe wieder beim ersten Bild.`,tap_fullscreen:`Aus: Antippen des Bildes öffnet den Dialog der Kamera.`,show_name:`Wird gezeigt, wenn kein Titel gesetzt ist.`},deflicker:`Helligkeit glätten`,show_icon:`Symbol anzeigen`,overlay_title:`Überschrift`,overlay_title_left:`Überschrift`,show_export:`Videoexport anbieten`,groups:{right:`Messwerte rechts`,left:`Messwerte links`,graphs:`Diagramme`,timeline:`Zeitleiste`,playback:`Wiedergabe`},summary:{values_none:`Keine Werte`,values_one:`1 Wert`,values_many:`{v} Werte`,graph_window:`{v} h Verlauf`,hidden:`Ausgeblendet`,day_marks:`Tagesmarkierungen`,nights:`Nächte markiert`,no_marks:`Ohne Markierungen`,autoplay:`Startet automatisch`,export_on:`Videoexport`,export_off:`Ohne Videoexport`,one_day:`Ein Tag`,whole_archive:`Ganzes Archiv`,loops:`Endlos`},new_entity:`Neue Entität`,color_default:`Akzentfarbe des Designs`,color_reset:`Standardfarbe verwenden`,row_helper:{show_icon:`Verwendet das Symbol der Entität aus Home Assistant.`,graph_hours:`Folgt dem Diagramm-Zeitraum der Karte, solange du ihn hier nicht änderst.`},day_timeline:`Ein Tag auf einmal`,loop:`Endlos abspielen`,tap_fullscreen:`Antippen für Vollbild`,title_size:`Titelgröße`,show_name:`Kameranamen zeigen`,sizes:{small:`Klein`,medium:`Mittel`,large:`Groß`}},actions:{show_camera:`Kameradetails anzeigen`,show_entity:`Details für {v} anzeigen`,hide_readings:`Messwerte ausblenden`,show_readings:`Messwerte einblenden`,show_fullscreen:`Im Vollbild zeigen`,close_fullscreen:`Vollbild schließen`},export:{open:`Video exportieren`,close:`Export schließen`,from:`Von`,to:`Bis`,start_here:`Bei diesem Bild beginnen`,end_here:`Bei diesem Bild enden`,preset_hours:`Letzte {v} h`,preset_days:`Letzte {v} T`,preset_all:`Alles`,fps:`Bilder pro Sekunde`,timestamp:`Datum und Uhrzeit`,readings:`Sensorwerte`,summary_empty:`Keine Bilder in diesem Zeitraum.`,start:`Exportieren`,cancel:`Abbrechen`,preparing:`Wird vorbereitet…`,running:`Bild {done} von {total} wird kodiert`,done:`Video fertig`,saved:`Gespeichert als {v}`,watch:`Ansehen`,download:`Herunterladen`,player:`Exportiertes Video`,close_video:`Video schließen`,cancelled:`Export abgebrochen.`,band:`Für den Export gewählter Zeitraum`,error:{export_running:`Für diese Kamera läuft bereits ein Export.`,export_no_frames:`In diesem Zeitraum gibt es keine Bilder.`,export_bad_range:`Das Ende des Zeitraums liegt vor seinem Anfang.`,export_cancelled:`Export abgebrochen.`,export_low_disk:`Im Medienordner ist nicht genug Speicherplatz frei.`,export_ffmpeg_missing:`ffmpeg wurde auf diesem Home Assistant nicht gefunden, daher konnte das Video nicht kodiert werden.`,export_ffmpeg_failed:`ffmpeg konnte das Video nicht kodieren. Details stehen im Home-Assistant-Protokoll.`,export_failed:`Der Export ist fehlgeschlagen. Details stehen im Home-Assistant-Protokoll.`,entry_not_loaded:`Diese Kamera ist gerade nicht geladen. Versuche es erneut, sobald sie gestartet ist.`,unknown:`Der Export konnte nicht gestartet werden.`},size:`Größe`,size_value:`{v} % der Breite`,position:`Position`,block_left:`Linker Block`,block_right:`Rechter Block`,positions:{left:`Links`,right:`Rechts`,top:`Oben`,bottom:`Unten`},folder:`Videos werden gespeichert in {v}`,browse:`Im Medienbrowser öffnen`,every:`Verwendete Bilder`,every_all:`Alle`,every_n:`Jedes {v}.`,every_hint:`Der Zeitraffer läuft schneller, das Video wird kürzer und die Datei kleiner.`,format:`Format`,aspects:{native:`Wie Kamera`,"16_9":`Querformat`,"9_16":`Hochformat`,"1_1":`Quadrat`},format_native:`Das Video behält das Format der Kamera.`,format_same:`Entspricht dem Format der Kamera, es wird nichts zugeschnitten.`,format_crop:`Nur das Kamerabild wird zugeschnitten. Datum und Sensorwerte ordnen sich im neuen Format neu an. Zieh den Rahmen im Bild, um den Ausschnitt zu verschieben.`,crop:`Bildausschnitt`,crop_center:`Zentrieren`,crop_middle:`Mitte`,soft_crop:`Dieser Ausschnitt hat nur {v} Pixel und wirkt am Handy unscharf. Für schärfere Videos wähle in den Einstellungen der Kamera unter „Verkleinern auf“ eine größere Breite.`,sizes_hint:`Dieses Format merkt sich eigene Größen, damit die Werte auch am Handy lesbar bleiben.`,frames:`Bilder`,length:`Länge`,file_size:`Dateigröße`,about:`etwa {v}`,size_estimate:`Geschätzt: zwischen {low} und {high}. Viel Bewegung im Bild macht die Datei größer.`,low_disk:`Im Medienordner sind nur {v} frei. Wähle einen kürzeren Zeitraum oder weniger Bilder.`}}};function Qe(e,t){let n=e.split(`.`).reduce((e,t)=>{if(e&&typeof e==`object`&&t in e)return e[t]},t);return typeof n==`string`?n:void 0}function H(e,t,n=``,r=``){let i=Ze[(t??`en`).toLowerCase().split(/[-_]/)[0]??`en`]??Ze.en??{},a=Ze.en??{},o=Qe(e,i);return o===void 0&&(o=Qe(e,a)),o===void 0&&(o=e),n!==``&&r!==``&&(o=o.replace(n,r)),o}function U(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var $e=e=>e===`right`||e===`left`,W=class extends F{constructor(...e){super(...e),this.open=/* @__PURE__ */ new Set,this.panels=customElements.get(`ha-expansion-panel`)!==void 0,this.accent=`#03a9f4`,this.t=(e,t)=>{let n=H(e,this.uiLanguage);return t===void 0?n:n.replace(`{v}`,t)},this.computeLabel=e=>{let t=this.hass?.localize?.(`ui.panel.lovelace.editor.card.generic.${e.name}`);if(t)return t;let n=this.t(`editor.${e.name}`);return n.startsWith(`editor.`)?e.name:n},this.helperFrom=e=>t=>{let n=`${e}.${t.name}`,r=this.t(n);return r===n?void 0:r},this.computeHelper=this.helperFrom(`editor.helper`),this.computeRowHelper=this.helperFrom(`editor.row_helper`)}static{this.styles=Le}setConfig(e){this.config=e}firstUpdated(){let e=getComputedStyle(this).getPropertyValue(`--primary-color`).trim();/^#[0-9a-f]{6}$/i.test(e)&&(this.accent=e)}connectedCallback(){super.connectedCallback(),this.panels||customElements.whenDefined(`ha-expansion-panel`).then(()=>{this.panels=!0})}get uiLanguage(){return this.hass?.locale?.language??this.hass?.language??`en`}emit(e){this.dispatchEvent(new CustomEvent(`config-changed`,{detail:{config:e},bubbles:!0,composed:!0}))}applyChanges(e){let t=He({...this.config,...e});this.config=t,this.emit(t)}renderForm(e){let t=B(this.config),n=e.filter(e=>!e.visible||e.visible(t));if(n.length===0)return M;let r=Object.fromEntries(n.map(e=>[e.name,t[e.name]])),i=n.map(({name:e,selector:t,required:n})=>({name:e,selector:this.localiseSelector(t),required:n}));return A`<ha-form
      .hass=${this.hass}
      .data=${r}
      .schema=${i}
      .computeLabel=${this.computeLabel}
      .computeHelper=${this.computeHelper}
      @value-changed=${e=>{e.stopPropagation();let t=e.detail.value,i=Object.fromEntries(n.filter(e=>t[e.name]!==r[e.name]).map(e=>[e.name,t[e.name]]));Object.keys(i).length>0&&this.applyChanges(i)}}
    ></ha-form>`}localiseSelector(e){let t=e.select;return t?.options?{...e,select:{...t,options:t.options.map(e=>({...e,label:e.label.startsWith(`editor.`)?this.t(e.label):e.label}))}}:e}renderGroup(e){return A`<ha-expansion-panel
      outlined
      .header=${this.t(`editor.groups.${e.id}`)}
      .secondary=${Xe(e.id,this.config,this.t)}
      @expanded-will-change=${t=>{t.stopPropagation();let n=new Set(this.open);t.detail.expanded?n.add(e.id):n.delete(e.id),this.open=n}}
    >
      <ha-icon slot="leading-icon" icon=${e.icon}></ha-icon>
      ${this.open.has(e.id)?this.renderGroupBody(e.id):M}
    </ha-expansion-panel>`}renderGroupBody(e){return $e(e)?this.renderReadings(e):A`<div class="ed-body">${this.renderForm(Je[e])}</div>`}renderFallback(){let e=qe.filter(e=>!$e(e.id)),t=B(this.config);return A`
      ${[`right`,`left`].map(e=>A`<div class="ed-fallback">
          <h4>${this.t(`editor.groups.${e}`)}</h4>
          ${this.renderReadings(e)}
        </div>`)}
      <ha-form
        .hass=${this.hass}
        .data=${t}
        .schema=${e.map(e=>({type:`expandable`,name:e.id,icon:e.icon,flatten:!0,schema:Je[e.id].filter(e=>!e.visible||e.visible(t)).map(({name:e,selector:t})=>({name:e,selector:t}))}))}
        .computeLabel=${e=>qe.some(t=>t.id===e.name)?this.t(`editor.groups.${e.name}`):this.computeLabel(e)}
        .computeHelper=${this.computeHelper}
        @value-changed=${e=>{e.stopPropagation(),this.applyChanges(e.detail.value)}}
      ></ha-form>
    `}rows(e){return this.config?.[V[e].rows]??[]}isFocused(e,t){return this.openRow?.side===e&&this.openRow.index===t}toggleFocus(e,t){this.openRow=this.isFocused(e,t)?void 0:{side:e,index:t}}saveRows(e,t){this.applyChanges({[V[e].rows]:t})}addRow(e){let t=this.rows(e);this.saveRows(e,[...t,{entity:``}]),this.openRow={side:e,index:t.length}}removeRow(e,t){this.saveRows(e,this.rows(e).filter((e,n)=>n!==t)),this.openRow?.side===e&&(this.openRow.index===t?this.openRow=void 0:this.openRow.index>t&&(this.openRow={side:e,index:this.openRow.index-1}))}moveRow(e,t,n){let r=[...this.rows(e)],i=t+n;i<0||i>=r.length||([r[t],r[i]]=[r[i],r[t]],this.saveRows(e,r),this.isFocused(e,t)?this.openRow={side:e,index:i}:this.isFocused(e,i)&&(this.openRow={side:e,index:t}))}patchRow(e,t,n){let r=this.rows(e).map((e,r)=>r===t?{...e,...n}:e);this.applyChanges({[V[e].rows]:r})}renderReadings(e){let t=this.rows(e);return A`<div class="ed-body">
      <p class="ed-hint">${this.t(`editor.overlay_${e}_hint`)}</p>
      ${this.renderForm([{name:V[e].title,selector:{text:{}}}])}
      ${t.length>0?A`<ul class="ed-rows">
            ${t.map((n,r)=>this.renderRow(e,n,r,t.length))}
          </ul>`:M}
      <div>
        <ha-button appearance="plain" @click=${()=>this.addRow(e)}>
          <ha-icon icon="mdi:plus" slot="icon" aria-hidden="true"></ha-icon>
          ${this.t(`editor.add_entity`)}
        </ha-button>
      </div>
    </div>`}rowTitle(e){let t=e.entity?this.hass?.states[e.entity]?.attributes.friendly_name:void 0;return e.name||t||e.entity||this.t(`editor.new_entity`)}rowSummary(e,t){let n=e.unit??(e.entity?this.hass?.states[e.entity]?.attributes.unit_of_measurement:void 0);return[e.entity&&e.entity!==t?e.entity:null,n||null,e.graph?this.t(`editor.graph`):null].filter(e=>e!==null).join(` · `)}renderRow(e,t,n,r){let i=this.rowTitle(t),a=this.rowSummary(t,i),o=this.isFocused(e,n);return A`<li class="ed-row ${o?`open`:``}">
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
            ${a?A`<span class="ed-row-summary">${a}</span>`:M}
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
      ${o?this.renderRowSettings(e,t,n):M}
    </li>`}renderRowSettings(e,t,n){let r=B(this.config),i={...Ue(t,r.graph_hours)};return A`<div class="ed-row-body">
      <ha-form
        .hass=${this.hass}
        .data=${i}
        .schema=${Ye(t,r)}
        .computeLabel=${this.computeLabel}
        .computeHelper=${this.computeRowHelper}
        @value-changed=${t=>{t.stopPropagation();let r=t.detail.value,a=Object.fromEntries(Object.keys(r).filter(e=>r[e]!==i[e]).map(e=>[e,r[e]]));Object.keys(a).length>0&&this.patchRow(e,n,a)}}
      ></ha-form>
      ${this.renderColor(e,t,n)}
    </div>`}renderColor(e,t,n){let r=t=>this.patchRow(e,n,{color:t.target.value}),i=t.color&&/^#[0-9a-f]{6}$/i.test(t.color)?t.color:this.accent;return A`<div class="ed-color">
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
      ${t.color?A`<ha-button
            appearance="plain"
            @click=${()=>this.patchRow(e,n,{color:void 0})}
          >
            ${this.t(`editor.color_reset`)}
          </ha-button>`:M}
    </div>`}render(){return!this.hass||!this.config?A`${M}`:A`<div class="ed">
      ${this.renderForm(Ke)}
      <div class="ed-groups">
        ${this.panels?qe.map(e=>this.renderGroup(e)):this.renderFallback()}
      </div>
    </div>`}};U([I({attribute:!1})],W.prototype,`hass`,void 0),U([L()],W.prototype,`config`,void 0),U([L()],W.prototype,`open`,void 0),U([L()],W.prototype,`openRow`,void 0),U([L()],W.prototype,`panels`,void 0),W=U([Me(`webcam-timelapse-card-editor`)],W);var et=class{constructor(e){this.task=e,this.running=!1,this.queued=!1,this.waiters=[]}request(){return new Promise(e=>{this.waiters.push(e),this.running?this.queued=!0:this.drain()})}get busy(){return this.running}async drain(){this.running=!0;try{do{this.queued=!1;let e=this.waiters;this.waiters=[];try{await this.task()}catch{}for(let t of e)t()}while(this.queued)}finally{this.running=!1}}},tt=`1.3.0`,nt=`webcam-timelapse-card`,rt=`webcam_timelapse/index`,it=`webcam_timelapse/luma`,at=`webcam_timelapse/export/start`,ot=`webcam_timelapse/export/subscribe`,st=`webcam_timelapse/export/cancel`,ct=`media_source/resolve_media`,lt=/* @__PURE__ */ new Map;function G(e,t){let n=`${e}|${JSON.stringify(t)}`,r=lt.get(n);return r===void 0&&(r=new Intl.DateTimeFormat(e,t),lt.set(n,r)),r}function ut(e,t){return G(`en-CA`,{timeZone:t,year:`numeric`,month:`2-digit`,day:`2-digit`}).format(/* @__PURE__ */ new Date(e*1e3))}function dt(e,t){let n=G(`en-GB`,{timeZone:t,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}).formatToParts(/* @__PURE__ */ new Date(e*1e3)),r=0,i=0,a=0;for(let e of n)e.type===`hour`?r=Number(e.value):e.type===`minute`?i=Number(e.value):e.type===`second`&&(a=Number(e.value));return r===24&&(r=0),r*3600+i*60+a}function ft(e,t,n,r){let i={timeZone:t,day:`2-digit`,month:`2-digit`};return r===`long`&&(i.weekday=`long`),r===`short`&&(i.weekday=`short`),G(n,i).format(/* @__PURE__ */ new Date(e*1e3))}function pt(e){return e>=560?`long`:e>=380?`short`:`date`}function mt(e,t,n){let r=Math.max(1,Math.floor(t/n));return Math.max(1,Math.ceil(e/r))}var ht=21600;function gt(e,t,n,r){let i=[],a=n-1,o=n=>ut(e+n*t,r),s=Math.max(1,Math.floor(ht/t)),c=0,l=o(0);for(;c<a;){let n=Math.min(c+s,a),r=o(n);if(r!==l){let a=c,s=n,u=r;for(;s-a>1;){let e=Math.floor((a+s)/2),t=o(e);t===l?a=e:(s=e,u=t)}i.push({position:s,slot:e+s*t,date:u})}c=n,l=r}return i}function _t(e,t,n,r){if(e.t0===null||e.count===0)return[];let i=pt(r),a=i===`long`?110:i===`short`?78:58,o=gt(e.t0,e.step,e.count,t),s=mt(o.length,r,a),c=Math.max(1,e.count-1);return o.map((e,r)=>{let a=e.date.endsWith(`-01`),o=a||r%s===0;return{position:e.position,left:e.position/c*100,label:o?ft(e.slot,t,n,i):``,isMonthStart:a}})}var vt=[600,900,1800,3600,7200,10800,21600,43200],yt=[600,900,1800,3600,7200,10800,14400,21600,43200],bt=9,xt=46;function St(e,t,n){if(e<=0)return null;let r=e/Math.max(2,Math.floor(n/bt));for(let e of vt)if(e>=r&&e>=t)return e;return null}function Ct(e,t,n,r){if(e.t0===null||e.count===0)return[];let i=e.t0,a=Math.max(1,e.count-1),o=i+a*e.step,s=St(o-i,e.step,r);if(s===null)return[];let c=r/(o-i),l=yt.find(e=>e%s===0&&e*c>=xt)??43200,u=[],d=dt(i,t)%s,f=d===0?i:i+(s-d),p=-1/0;for(let c=0;f<=o&&c<4096;c++){let o=dt(f,t),c=o%s;if(c===0){let s=Math.round((f-i)/e.step),c=s/a*100,d=c/100*r,m=``;o%l===0&&d-p>=xt&&(m=Tt(f,t,n),p=d),u.push({position:s,left:c,label:m})}f+=s-c}return u}function wt(e,t,n){return G(n,{timeZone:t,weekday:`short`,day:`2-digit`,month:`2-digit`,hour:`2-digit`,minute:`2-digit`}).format(/* @__PURE__ */ new Date(e*1e3))}function Tt(e,t,n){return G(n,{timeZone:t,hour:`2-digit`,minute:`2-digit`}).format(/* @__PURE__ */ new Date(e*1e3))}function Et(e,t,n){if(e.t0===null||e.count===0)return[];let r=e.t0,i=[{position:0,date:ut(r,n)},...gt(r,e.step,e.count,n)];return i.map((n,r)=>{let a=(i[r+1]?.position??e.count)-1,o=0;for(let e=n.position;e<=a;e++)o+=t[e]??0;return{date:n.date,from:n.position,to:a,frames:o}})}function Dt(e,t){let n=0,r=e.length-1;for(;n<=r;){let i=n+r>>1,a=e[i];if(t<a.from)r=i-1;else if(t>a.to)n=i+1;else return i}return-1}function K(e,t,n){for(let r=t;r>=0&&r<e.length;r+=n)if(e[r].frames>0)return r;return-1}function Ot(e,t){let n=e.findIndex(e=>e.date>=t&&e.frames>0);return n>=0?n:K(e,e.length-1,-1)}function q(e,t,n,r){let i=r===1?t:n;for(let a=i;a>=t&&a<=n;a+=r)if(e[a])return a;return null}function kt(e,t,n){let r=q(e,t,n,1),i=q(e,t,n,-1);return r===null||i===null?null:{first:r,last:i}}function At(e,t,n,r,i){let a=q(e,t+Math.max(1,n),r.to,1);if(a!==null)return a;let o=kt(e,r.from,r.to);return o===null?null:o.last>t?o.last:i?o.first:null}function jt(e,t,n,r,i){if(e.t0===null)return n.from;let a=dt(e.t0+r*e.step,i),o=e=>Math.min(Math.max(e,n.from),n.to),s=n.from;for(let t=0;t<2;t++){let t=dt(e.t0+s*e.step,i);s=o(Math.round(s+(a-t)/e.step))}return q(t,s,n.to,1)??q(t,n.from,s,-1)??n.from}function Mt(e,t,n){if(e.t0===null)return e;let r=[];for(let[i,a]of e.gaps){let e=Math.max(i,t),o=Math.min(i+a,n+1);o>e&&r.push([e-t,o-e])}return{...e,t0:e.t0+t*e.step,count:n-t+1,gaps:r}}var Nt={radius:6,maxGain:1.5};function Pt(e,t=.15){if(e.length===0)return 0;let n=e.toSorted((e,t)=>e-t),r=Math.floor(n.length*t),i=n.length-2*r>=3?n.slice(r,n.length-r):n;return i.reduce((e,t)=>e+t,0)/i.length}function Ft(e,t=Nt){let n=new Float32Array(e.length).fill(1),{radius:r,maxGain:i}=t;if(r<1||e.length===0)return n;let a=1/i;for(let t=0;t<e.length;t++){let o=e[t];if(o==null||o<8)continue;let s=Math.max(0,t-r),c=Math.min(e.length-1,t+r),l=[];for(let t=s;t<=c;t++){let n=e[t];n!=null&&n>=8&&l.push(n)}if(l.length<3)continue;let u=Pt(l);n[t]=Math.min(Math.max(u/o,a),i)}return n}function It(e){let t=Math.min(Math.max(e,0),100);return t===0?0:Math.max(1,Math.round(t/100*12))}var Lt={base:``,ext:`.webp`,step:600,t0:null,count:0,gaps:[],retention_days:0,online:!0,newest_slot:null};function J(e,t){return e.t0===null||t<0||t>=e.count?null:e.t0+t*e.step}function Rt(e,t){let n=J(e,t);return n===null?null:`${e.base}${n}${e.ext}`}function zt(e){let t=new Uint8Array(e.count).fill(1);for(let[n,r]of e.gaps){let i=Math.max(0,n),a=Math.min(e.count,n+r);for(let e=i;e<a;e++)t[e]=0}return t}function Bt(e,t,n=1){for(let r=t;r>=0&&r<e.length;r+=n)if(e[r])return r;return null}function Vt(e){return e.t0!==null&&e.count>0}var Ht=48,Ut=class{constructor(e,t=Ht){this.fetchFrame=e,this.capacity=t,this.entries=/* @__PURE__ */ new Map,this.arrived=/* @__PURE__ */ new Set}get(e){let t=this.entries.get(e);if(t)return this.entries.delete(e),this.entries.set(e,t),t;let n=this.load(e).then(t=>(this.entries.get(e)===n&&(t===null?this.entries.delete(e):this.arrived.add(e)),t));return this.entries.set(e,n),this.evict(),n}has(e){return this.arrived.has(e)}requested(e){return this.entries.has(e)}clear(){for(let e of this.entries.values())Wt(e);this.entries.clear(),this.arrived.clear()}async load(e){try{let t=await this.fetchFrame(e);if(t.ok)return URL.createObjectURL(await t.blob())}catch{}return null}evict(){for(let[e,t]of this.entries){if(this.entries.size<=this.capacity)return;this.entries.delete(e),this.arrived.delete(e),Wt(t)}}};function Wt(e){e.then(e=>{e&&URL.revokeObjectURL(e)})}var Gt=class{constructor(e){this.size=e,this.cursor=0,this.slots=Array.from({length:e},()=>null)}prefetch(e){let t=new Image;t.decoding=`async`,t.fetchPriority=`low`,t.src=e,this.slots[this.cursor]=t,this.cursor=(this.cursor+1)%this.size}clear(){this.slots.fill(null),this.cursor=0}};function Kt(e){return Math.min(Math.max(Math.round(4*e),4),16)}var qt=500,Jt=1e3/33;1e3/qt;function Yt(e){let t=Math.max(e,0)*2;if(t<=0)return{stride:1,frameDelay:qt};let n=Math.max(1,Math.round(t/Jt));return{stride:n,frameDelay:Math.max(1e3*n/t,33)}}function Xt(e,t,n,r,i){let a=Math.max(1,r),o=i>t+n*a?t:Math.max(i,t),s=[];for(let r=1;r<=n;r++){let n=t+r*a;if(n<=o)continue;let i=Bt(e,n);if(i===null)break;i>o&&(s.push(i),o=i)}return s}function Zt(e){return e.currentSrc!==e.requested||!e.complete?`pending`:e.naturalWidth>0?`ready`:`failed`}function Qt(e){return e.configured&&!e.reducedMotion&&!e.alreadyPlaying}function $t(e,t,n){return n.reducedMotion?0:n.playing?e>4?0:Math.min(120,Math.round(t/2)):120}function en(e){return e?.trim()||void 0}function tn(e){let t=[],n=e?.entities_left??[];n.length>0&&t.push({side:`left`,title:en(e?.overlay_title_left),entities:n});let r=e?.entities??[];return r.length>0&&t.push({side:`right`,title:en(e?.overlay_title),entities:r}),t}function nn(e){return tn(e).flatMap(e=>e.entities)}var rn=[12,24,30,60],an=[`left`,`right`,`top`,`bottom`],on={min:10,max:80,step:5,default:30},sn={min:5,max:50,step:5,default:15},cn=[`native`,`16:9`,`9:16`,`1:1`],ln={"16:9":16/9,"9:16":9/16,"1:1":1},un={native:`native`,"16:9":`landscape`,"9:16":`portrait`,"1:1":`square`},dn={native:`mdi:camera-outline`,"16:9":`mdi:crop-landscape`,"9:16":`mdi:crop-portrait`,"1:1":`mdi:crop-square`},fn={native:{timestamp:sn.default,readings:on.default},"16:9":{timestamp:sn.default,readings:on.default},"1:1":{timestamp:20,readings:40},"9:16":{timestamp:30,readings:55}},pn=[1,2,5,10],Y=e=>Math.max(2,e-e%2);function mn(e,t,n){let[r,i]=e;if(t===`native`)return[0,0,r,i];let a=ln[t],o=Math.min(1,Math.max(0,n/100));if(r/i>a){let e=Math.min(Y(hn(i*a)),Y(r)),t=hn((r-e)*o);return[t,0,t+e,Y(i)]}let s=Math.min(Y(hn(r/a)),Y(i)),c=hn((i-s)*o);return[0,c,Y(r),c+s]}function hn(e){let t=Math.floor(e),n=e-t;return n>.5?t+1:n<.5||t%2==0?t:t+1}function gn(e,t){let[n,r,i,a]=mn(e,t,50);return i-n<Y(e[0])?`x`:a-r<Y(e[1])?`y`:null}function _n(e,t,n){let[r,i,a,o]=mn(e,t,n),[s,c]=e;return{left:r/s*100,top:i/c*100,width:(a-r)/s*100,height:(o-i)/c*100}}function vn(e,t,n){let[r,i,a,o]=mn(e,t,n);return[Y(a-r),Y(o-i)]}function yn(e,t){return e<=0?0:Math.ceil(e/Math.max(1,t))}var bn=.1,xn={low:.7,high:1.3};function Sn(e,t){let n=e*t[0]*t[1]*bn/8;return{bytes:n,low:n*xn.low,high:n*xn.high}}var Cn=[[`16:9`,16/9],[`4:3`,4/3],[`3:2`,3/2],[`5:4`,5/4],[`1:1`,1],[`21:9`,21/9],[`9:16`,9/16],[`3:4`,3/4]];function wn(e){let t=e[0]/e[1],n=Cn.find(([,e])=>Math.abs(t/e-1)<.01);return n?n[0]:`${t.toFixed(2)}:1`}var Tn=[24,72,168];function En(e){return e.t0===null||e.count===0?null:{start:0,end:e.count-1}}function Dn(e,t){let n=Math.max(0,t-1),r=e=>Math.min(Math.max(Math.round(e),0),n),i=r(e.start),a=r(e.end);return i<=a?{start:i,end:a}:{start:a,end:i}}function On(e,t,n){let r=Dn({start:t,end:t},n).start;return{start:r,end:Math.max(e.end,r)}}function kn(e,t,n){let r=Dn({start:t,end:t},n).end;return{start:Math.min(e.start,r),end:r}}function An(e,t){let n=En(e);if(n===null)return null;let r=Math.round(t*3600/e.step);return{start:Math.max(0,n.end-r),end:n.end}}function jn(e,t){return e.count*e.step>t*3600}function Mn(e,t){let n=0,r=Math.min(t.end,e.length-1);for(let i=Math.max(0,t.start);i<=r;i++)e[i]&&n++;return n}function Nn(e,t){let n=J(e,t.start),r=J(e,t.end);return n===null||r===null?null:{start:n,end:r}}function Pn(e,t){let n=Math.max(1,t-1);return{left:e.start/n*100,width:(e.end-e.start)/n*100}}function Fn(e){if(!Number.isFinite(e)||e<=0)return`0 s`;if(e<60)return e<10?`${(Math.round(e*10)/10).toString()} s`:`${Math.round(e)} s`;let t=Math.round(e),n=e=>String(e).padStart(2,`0`),r=Math.floor(t/60);return r<60?`${r}:${n(t%60)} min`:`${Math.floor(r/60)}:${n(r%60)}:${n(t%60)} h`}function In(e){return`/media-browser/browser/${encodeURIComponent(`,${e}`)}`}function Ln(e){if(!Number.isFinite(e)||e<=0)return`0 MB`;let t=e/1e6;return t>=1e3?`${(t/1e3).toFixed(1)} GB`:t>=10?`${Math.round(t)} MB`:`${t.toFixed(1)} MB`}function Rn(e){return!e||e.total<=0?0:Math.min(1,Math.max(0,e.done/e.total))}function zn(e){let t=/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(e.trim());return t?`#${t.slice(1,4).map(e=>Math.min(255,Number(e)).toString(16).padStart(2,`0`)).join(``)}`:e}function Bn(e,t){return Number.isFinite(e)?Math.min(t.max,Math.max(t.min,Math.round(e))):t.default}function Vn(e,t){if(nn(e).length===0)return null;let n=B(e),r=e=>(e??[]).map(e=>e.color?{...e,color:zn(t(e.color))}:e);return{entities:r(e.entities),entities_left:r(e.entities_left),overlay_title:e.overlay_title??``,overlay_title_left:e.overlay_title_left??``,graph_hours:n.graph_hours,show_graph:n.show_graph,show_sun:n.show_sun,accent_color:zn(t(`var(--wtl-accent)`))}}function Hn(e,t,n,r,i,a){let o=Nn(t,n);return o===null?null:{entity_id:e.camera_entity,start:o.start,end:o.end,fps:r.fps,deflicker:Math.min(100,Math.max(0,Math.round(B(e).deflicker))),timestamp:r.timestamp,timestamp_size:Bn(r.timestampSize,sn),overlay:r.readings?Vn(e,a):null,readings_size:Bn(r.readingsSize,on),readings_position:r.positions.right??null,readings_position_left:r.positions.left??null,aspect:un[r.aspect],crop_position:Math.min(100,Math.max(0,Math.round(r.cropPosition))),every:Math.min(60,Math.max(1,Math.round(r.every))),language:i}}var Un=/* @__PURE__ */ new Set([`unknown`,`unavailable`,`none`,``]),Wn=/* @__PURE__ */ new Map,Gn=/* @__PURE__ */ new Map;function Kn(e){if(typeof e.lu==`number`)return Math.round(e.lu*1e3);let t=e.lu??e.last_updated??e.last_changed;return t?new Date(t).getTime():0}function qn(e,t){let n=(e.a??e.attributes)?.[t];if(typeof n!=`string`&&typeof n!=`number`)return null;let r=new Date(n).getTime();return Number.isFinite(r)&&r>0?r:null}async function Jn(e,t,n){let r=e?.callWS?.bind(e);if(!r||t.length===0)return/* @__PURE__ */ new Map;let i=n.timeAttributes??{},a=`${t.toSorted().join(`,`)}|${n.days}`,o=Gn.get(a);if(o)return o;let s=/* @__PURE__ */ new Date,c=/* @__PURE__ */ new Date(s.getTime()-n.days*864e5),l=Object.keys(i).length>0,u=(async()=>{try{let e=await r({type:`history/history_during_period`,start_time:c.toISOString(),end_time:s.toISOString(),entity_ids:t,minimal_response:!l,no_attributes:!l,significant_changes_only:!0}),n=/* @__PURE__ */ new Map;for(let r of t){let t=i[r],a=(e?.[r]??[]).map(e=>{let n=String(e.s??e.state??``).trim(),r=Un.has(n.toLowerCase())?NaN:parseFloat(n);return{at:(t?qn(e,t):null)??Kn(e),value:r}}).filter(e=>Number.isFinite(e.value)&&e.at>0).toSorted((e,t)=>e.at-t.at);n.set(r,a),Wn.set(r,a)}return n}catch{return new Map(t.map(e=>[e,Wn.get(e)??[]]))}finally{Gn.delete(a)}})();return Gn.set(a,u),u}function Yn(e,t,n){if(e.length===0)return null;let r=0,i=e.length-1,a=-1;for(;r<=i;){let n=r+i>>1;e[n].at<=t?(a=n,r=n+1):i=n-1}if(a===-1)return null;let o=e[a];return{value:o.value,at:o.at,stale:t-o.at>n}}function Xn(e){if(!Number.isFinite(e)||e<=0)return 0;let t=e*(1+1e-9),n=10**Math.floor(Math.log10(t)),r=t/n;return(r>=5?5:r>=2?2:1)*n}var Zn=/* @__PURE__ */ new WeakMap;function Qn(e){let t=Zn.get(e);if(t)return t;let n=[];for(let t=1;t<e.length;t++){let r=Math.abs(e[t].value-e[t-1].value);r>0&&n.push(r)}n.sort((e,t)=>e-t);let r=n[Math.floor(n.length*.1)],i={quantum:r===void 0?0:Xn(r),staleAfter:$n(e)};return Zn.set(e,i),i}function $n(e,t=54e5){if(e.length<3)return t;let n=[];for(let t=1;t<e.length;t++)n.push(e[t].at-e[t-1].at);n.sort((e,t)=>e-t);let r=n[n.length>>1]??t;return Math.max(r*2,t)}function er(e,t,n){let r=n*36e5/2,i=t-r,a=t+r,o=e.filter(e=>e.at>=i&&e.at<=a);if(o[0]?.at===i)return o;let s;for(let t of e){if(t.at>=i)break;s=t}return s?[{at:i,value:s.value},...o]:o}var tr=240,nr=44,rr=3;function ir(e){if(!Number.isFinite(e)||e<=0)return 1;let t=10**Math.floor(Math.log10(e)),n=e/t;return(n>5?10:n>2?5:n>1?2:1)*t}function ar(e){if(e.length===0)return 0;let t=1/0,n=-1/0;for(let r of e)r.value<t&&(t=r.value),r.value>n&&(n=r.value);return n-t}function or(e){let{points:t,at:n,hours:r,color:i,label:a,quantum:o=0,nights:s=[]}=e;if(t.length===0)return null;let c=r*36e5/2,l=n-c,u=n+c,d=u-l||1,f=1/0,p=-1/0;for(let e of t)e.value<f&&(f=e.value),e.value>p&&(p=e.value);let m=p-f,h=(f+p)/2,g=Math.max(4*o,Math.abs(h)*1e-9),_=Math.max(m,g)||1,v=h-_/2,y=h+_/2;if(m>0){let e=ir(_/4);v=Math.floor(v/e)*e,y=Math.ceil(y/e)*e,y>v||(v=h-_/2,y=h+_/2)}let ee=y-v||1,b=e=>rr+(e-l)/d*234,te=e=>41-(e-v)/ee*38,x=[];t.forEach((e,t)=>{let n=b(e.at),r=te(e.value);t===0?x.push(`M ${n.toFixed(1)} ${r.toFixed(1)}`):x.push(`H ${n.toFixed(1)}`,`V ${r.toFixed(1)}`)});let ne=t[t.length-1];x.push(`H ${b(u).toFixed(1)}`);let re=s.map(e=>({left:rr+e.left*234,width:e.width*234})),S=b(n),C=ne;for(let e=t.length-1;e>=0;e--)if(t[e].at<=n){C=t[e];break}return ge`
    <svg
      class="spark"
      viewBox="0 0 ${tr} ${nr}"
      preserveAspectRatio="none"
      role="img"
      aria-label=${a}
    >
      ${re.map(e=>ge`<rect
          class="spark-night"
          x=${e.left.toFixed(1)}
          y="0"
          width=${e.width.toFixed(1)}
          height=${nr}
        />`)}
      <path
        d=${x.join(` `)}
        fill="none"
        stroke=${i}
        stroke-width="1.5"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
      <line
        x1=${S.toFixed(1)}
        y1="0"
        x2=${S.toFixed(1)}
        y2=${nr}
        stroke="currentColor"
        stroke-width="1"
        opacity="0.5"
        vector-effect="non-scaling-stroke"
      />
      <path
        d="M ${S.toFixed(1)} ${te(C.value).toFixed(1)} L ${S.toFixed(1)} ${te(C.value).toFixed(1)}"
        stroke=${i}
        stroke-width="5"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  `}function sr(e){return e??1/0}function X(e,t){return t===null?e:`${e}?w=${t}`}function cr(e,t,n){let r=Math.ceil(Math.max(0,t)*Math.max(1,n));return e.find(e=>e>=r)??null}function lr(e,t){return e.length===0?null:cr(e,t,1)??e[e.length-1]}function ur(e){let t=e[e.length-1];return t>=1920?t:null}function dr(e){let{sizes:t}=e;return t.length===0?null:e.scrubbing?lr(t,e.cssPixels):e.playing?e.speed>4?lr(t,e.cssPixels):cr(t,e.cssPixels,e.pixelRatio)??ur(t):e.fullscreen?null:cr(t,e.cssPixels,e.pixelRatio)}function fr(e,t,n,r=()=>!1){let i=e.filter(e=>e<=sr(t));t===null&&i.push(null);for(let e=i.length-1;e>=0;e--)if(n(i[e]))return i[e];return r(t)?t:e.length>0?e[0]:null}var pr=144;function mr(e,t,n,r,i=pr){let a=[],o=Math.min(Math.max(n,e),t);for(let n=0;a.length<i;n++){let s=o+n,c=o-n;if(s>t&&c<e)break;s<=t&&r(s)&&a.push(s),n>0&&c>=e&&r(c)&&a.length<i&&a.push(c)}return a}var hr=864e5,gr=2440587.5,_r=2451545,Z=Math.PI/180,vr=23.4397,yr=-.833;function br(e,t,n){let r=2451545.0009-n/360+e,i=xr(r),a=(357.5291+.98560028*(r-_r))%360,o=(a+(1.9148*Math.sin(a*Z)+.02*Math.sin(2*a*Z)+3e-4*Math.sin(3*a*Z))+180+102.9372)%360,s=r+.0053*Math.sin(a*Z)-.0069*Math.sin(2*o*Z),c=Math.sin(o*Z)*Math.sin(vr*Z),l=Math.cos(Math.asin(c)),u=(Math.sin(yr*Z)-Math.sin(t*Z)*c)/(Math.cos(t*Z)*l);if(!Number.isFinite(u)||Math.abs(u)>1)return{noon:i,rise:null,set:null,polarNight:u>1};let d=Math.acos(u)/Z;return{noon:i,rise:xr(s-d/360),set:xr(s+d/360),polarNight:!1}}function xr(e){return(e-gr)*hr}function Sr(e,t){return Math.round(e/hr+gr-_r-9e-4+t/360)}function Cr(e,t,n,r){if(!Number.isFinite(e)||!Number.isFinite(t)||t<=e||!Number.isFinite(n)||!Number.isFinite(r)||Math.abs(n)>90)return[];let i=Sr(e,r)-1,a=Sr(t,r)+1;if(a-i>800)return[];let o=[];for(let e=i;e<=a;e++){let t=br(e,n,r);if(t.set===null){t.polarNight&&Er(o,t.noon-hr/2,t.noon+hr/2);continue}let i=br(e+1,n,r);Er(o,t.set,i.rise??i.noon-hr/2)}return Dr(o,e,t)}var wr=4/234;function Tr(e,t,n,r){let i=t-e;if(!(i>0))return[];let a=Cr(e,t,n,r).map(t=>({left:(t.from-e)/i,width:(t.to-t.from)/i}));return a.reduce((e,t)=>Math.max(e,t.width),0)>=wr?a:[]}function Er(e,t,n){if(n<=t)return;let r=e[e.length-1];r&&t<=r.to?r.to=Math.max(r.to,n):e.push({from:t,to:n})}function Dr(e,t,n){let r=[];for(let i of e){let e=Math.max(i.from,t),a=Math.min(i.to,n);a>e&&r.push({from:e,to:a})}return r}function Or(e){if(!e)return;let t=e.trim();if(t.startsWith(`/`)||t.startsWith(`https://`))return t}function kr(e){if(!Number.isFinite(e)||e<=0)return`0`;if(e>=100)return Math.round(e).toString();let t=e.toPrecision(2);return t.includes(`.`)?t.replace(/0+$/,``).replace(/\.$/,``):t}function Ar(e){return!Number.isFinite(e)||e<=0?``:e<1?`${Math.round(e*60)} min`:e<48?`${Math.round(e)} h`:`${Math.round(e/24)} d`}function jr(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var Q={scale:1,x:0,y:0},Mr=2.5;function Nr(e,t,n){let r=Math.min(Math.max(e.scale,1),8),i=(e,t)=>Math.min(0,Math.max(t-t*r,e));return{scale:r,x:i(e.x,t),y:i(e.y,n)}}function Pr(e,t,n,r,i,a){let o=Math.min(Math.max(e.scale*t,1),8),s=o/e.scale;return Nr({scale:o,x:n-(n-e.x)*s,y:r-(r-e.y)*s},i,a)}function Fr(e,t,n,r,i){return Nr({...e,x:e.x+t,y:e.y+n},r,i)}function Ir(e,t){let n=t===1?e*40:e;return Math.exp(-n*.0015)}function Lr(e){return e.scale===1?``:`translate(${e.x}px, ${e.y}px) scale(${e.scale})`}var Rr=`rz-version-banner-r1`,zr={en:{update:(e,t)=>`${e} ${t} is installed. Reload the page to finish the update.`,reload:`Reload`,reloading:`Reloading…`,stuck:`The old card is still in the cache. Clear the site data for Home Assistant in your browser, or reset the frontend cache in the app settings.`,hide:`Hide`},de:{update:(e,t)=>`${e} ${t} ist installiert. Lade die Seite neu, um das Update abzuschließen.`,reload:`Neu laden`,reloading:`Wird neu geladen…`,stuck:`Die alte Karte liegt noch im Cache. Lösche im Browser die Websitedaten für Home Assistant oder setze in den App-Einstellungen den Frontend-Cache zurück.`,hide:`Ausblenden`}},Br=`M21,10.12H14.22L16.96,7.3C14.23,4.6 9.81,4.5 7.08,7.2C4.35,9.91 4.35,14.28 7.08,17C9.81,19.7 14.23,19.7 16.96,17C18.32,15.65 19,14.08 19,12.1H21C21,14.08 20.12,16.65 18.36,18.39C14.85,21.87 9.15,21.87 5.64,18.39C2.14,14.92 2.11,9.28 5.62,5.81C9.13,2.34 14.76,2.34 18.27,5.81L21,3V10.12M12.5,8V12.25L16,14.33L15.28,15.54L11,13V8H12.5Z`,Vr=`M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z`,Hr=/* @__PURE__ */ new Set,Ur=/* @__PURE__ */ new WeakMap,Wr=/* @__PURE__ */ new WeakMap,Gr=/* @__PURE__ */ new WeakMap,Kr=/* @__PURE__ */ new WeakSet,qr=/* @__PURE__ */ new Set,Jr=/* @__PURE__ */ new Set,Yr=/* @__PURE__ */ new Set,Xr={},Zr=`rz-version-banner:`;function Qr(e){for(let t of Hr)t(e)}function $r(e,t){let n=e.get(t);return n||(n=/* @__PURE__ */ new Map,e.set(t,n)),n}async function ei(e,t){let n=e.callWS;if(typeof n!=`function`)return null;try{let r=(await n.call(e,{type:t}))?.version;return typeof r==`string`&&r!==``?r:null}catch{return null}}function ti(e,t,n){let r=$r(Wr,t),i=Gr.get(t)??0;r.get(n)!==i&&(r.set(n,i),ei(e,n).then(e=>{(Gr.get(t)??0)===i&&(r.delete(n),$r(Ur,t).set(n,e),Qr({kind:`answer`,key:t,type:n}))}))}function ni(e){if(Kr.has(e))return;Kr.add(e);let t=e.addEventListener;typeof t==`function`&&t.call(e,`ready`,()=>{Gr.set(e,(Gr.get(e)??0)+1),Ur.get(e)?.clear(),Qr({kind:`reconnect`,key:e})})}function ri(e,t){try{return window.sessionStorage.getItem(`${Zr}${e}:${t}`)===`1`}catch{return!1}}function ii(e,t){try{window.sessionStorage.setItem(`${Zr}${e}:${t}`,`1`)}catch{}}function ai(e){try{let t=window.sessionStorage;for(let n=t.length-1;n>=0;--n){let r=t.key(n);r?.startsWith(Zr)&&r.includes(`:${e}@`)&&t.removeItem(r)}}catch{}}async function oi(){let e=(async()=>{let e=globalThis.caches;if(!e)return;let t=await e.keys();await Promise.all(t.map(t=>e.delete(t)))})().catch(()=>void 0);await Promise.race([e,new Promise(e=>setTimeout(e,2e3))]),window.location.reload()}function si(e){return(e?.locale?.language??e?.language??``).toLowerCase().startsWith(`de`)?`de`:`en`}var ci=class extends F{static{this.properties={domain:{attribute:!1},version:{attribute:!1},name:{attribute:!1},_answer:{state:!0},_busy:{state:!0},_lang:{state:!0}}}constructor(){super(),this._type=``,this._stage=null,this._id=``,this._speaks=``,this._onSignal=e=>{e.kind===`hide`?e.type===this._type&&this.requestUpdate():e.key===this._key&&(e.kind===`reconnect`?this._hass&&ti(this._hass,e.key,this._type):e.type===this._type&&(this._answer=Ur.get(e.key)?.get(e.type)??null))},this._onReload=()=>{!this._busy&&this._id&&(this._busy=!0,Jr.add(this._id),ii(`reload`,this._id),oi())},this._onHide=()=>{this._id&&(Yr.add(this._id),ii(`hide`,this._id),Qr({kind:`hide`,type:this._type}))},this.domain=``,this.version=``,this.name=``,this._answer=null,this._busy=!1,this._lang=`en`}get hass(){return this._hass}set hass(e){this._hass=e;let t=si(e);t!==this._lang&&(this._lang=t),this._sync()}connectedCallback(){super.connectedCallback(),Hr.add(this._onSignal),this._sync()}disconnectedCallback(){super.disconnectedCallback(),Hr.delete(this._onSignal),this._key=void 0}_sync(){let e=this._hass;if(!e||!this.domain||!this.isConnected)return;let t=e.connection,n=typeof t==`object`&&t?t:Xr,r=`${this.domain}/card_version`;if(n===this._key&&r===this._type)return;this._key=n,this._type=r,ni(n);let i=Ur.get(n)?.get(r);i===void 0?ti(e,n,r):this._answer=i}willUpdate(e){e.has(`domain`)&&this._sync();let t=this._answer;e.has(`_answer`)&&t===this.version&&ai(this._type),this._stage=this._computeStage(),this._id=this._stage&&t?`${this._type}@${t}`:``;let n=`${this._id}:${this._stage??``}`;this._id&&this._speaks!==n&&!qr.has(n)&&(qr.add(n),this._speaks=n),this.hidden=this._stage===null}_computeStage(){let e=this._answer;if(!e||!this._type||e===this.version)return null;let t=`${this._type}@${e}`;return Yr.has(t)||ri(`hide`,t)?null:!Jr.has(t)&&ri(`reload`,t)?`stuck`:`update`}render(){let e=this._answer;if(!this._stage||!e)return M;let t=zr[this._lang],n=this._stage===`stuck`,r=t.reload;n?r=t.hide:this._busy&&(r=t.reloading);let i=this._speaks===`${this._id}:${this._stage}`?`alert`:M;return A`<div class=${n?`banner stuck`:`banner`} lang=${this._lang}>
      <div class="body">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d=${n?Vr:Br}></path>
        </svg>
        <p class="message" role=${i}>${n?t.stuck:t.update(this.name,e)}</p>
      </div>
      <button
        class="action"
        type="button"
        aria-disabled=${this._busy?`true`:M}
        @click=${n?this._onHide:this._onReload}
      >${r}</button>
    </div>`}static{this.styles=o`:host {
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
}`}};customElements.get(Rr)||customElements.define(Rr,ci);function li(e,t){return t.preview||!e?M:A`<rz-version-banner-r1
    .hass=${e}
    .domain=${t.domain}
    .version=${t.version}
    .name=${t.name}
  ></rz-version-banner-r1>`}var ui=z.speed,di=80,fi=1500,pi=10,mi=8,hi=300,gi=190,_i=110,vi=24,yi=`webcam-timelapse:loop:`;function bi(e){try{let t=window.localStorage.getItem(yi+e);return t===null?void 0:t===`1`}catch{return}}function xi(e,t){try{window.localStorage.setItem(yi+e,t?`1`:`0`)}catch{}}function Si(){return navigator.connection?.saveData===!0}var Ci=`webcam-timelapse:aspect:`;function wi(e){try{let t=window.localStorage.getItem(Ci+e);return t!==null&&/^[1-9]\d* \/ [1-9]\d*$/.test(t)?t:void 0}catch{return}}function Ti(e,t){try{window.localStorage.setItem(Ci+e,t)}catch{}}function Ei(e,t){let n=Math.round(e),r=Math.round(t);if(n<r)return`1 / 1`;if(n*9>r*21)return`21 / 9`;let i=(e,t)=>t===0?e:i(t,e%t),a=i(n,r)||1;return`${n/a} / ${r/a}`}var $=class extends F{constructor(...e){super(...e),this.preview=!1,this.index=Lt,this.position=0,this.playing=!1,this.speed=1,this.looping=z.loop,this.trackWidth=600,this.history=/* @__PURE__ */ new Map,this.folded=/* @__PURE__ */ new Set,this.exportOpen=!1,this.exportRange=null,this.exportFps=24,this.exportStamp=!0,this.exportReadings=!0,this.exportAspect=`native`,this.exportCrop=50,this.exportEvery=1,this.exportSizes={...fn},this.frameSize=null,this.exportPositions={},this.exportStatus=null,this.watching=!1,this.exportSubscription=0,this.fullscreenRowWidth=0,this.zoom=Q,this.pointers=/* @__PURE__ */ new Map,this.pointerMoved=!1,this.pointerTravel=0,this.present=/* @__PURE__ */ new Uint8Array,this.frames=new Ut(e=>this.hass?.fetchWithAuth?.(e)??Promise.reject(/* @__PURE__ */ Error(`No hass`))),this.smallFrames=new Ut(e=>this.hass?.fetchWithAuth?.(e)??Promise.reject(/* @__PURE__ */ Error(`No hass`)),320),this.stageAspect=[4,3],this.scrubbing=!1,this.warmToken=0,this.ring=new Gt(Kt(1)),this.prefetchedThrough=-1,this.useLayerA=!0,this.frameGeneration=0,this.swaps=new et(()=>this.performSwap()),this.gains=/* @__PURE__ */ new Float32Array,this.rulerCache=[],this.autoplayPending=!0,this.playCounter=0,this.lastScrubAt=0,this.visible=!0,this.onScreen=!0,this.onVisibilityChange=()=>{this.visible=document.visibilityState===`visible`,this.reconcilePlayback(),this.visible&&this.refreshIndex(),this.loadedPosition!==void 0&&this.warmWindow()},this.togglePlay=()=>{let{from:e,to:t}=this.window,n=kt(this.present,e,t);!this.playing&&n!==null&&(this.atLive||this.position>=n.last)&&(this.position=n.first),this.playing=!this.playing,this.reconcilePlayback(),this.refineShown(),this.playing||this.warmWindow()},this.toggleLoop=()=>{this.looping=!this.looping,xi(this.config?.camera_entity??``,this.looping)},this.cycleSpeed=()=>{let e=R[(R.indexOf(this.speed)+1)%R.length];this.speed=e??1,this.ring=new Gt(Kt(this.speed)),this.prefetchedThrough=-1},this.onScrub=e=>{this.scrubTo(Number(e.target.value))},this.onScrubCommit=e=>{this.scrubSettle&&window.clearTimeout(this.scrubSettle),this.scrubSettle=void 0,this.pendingPosition=Number(e.target.value),this.settleScrub()},this.jumpToNow=()=>{this.playing=!1,this.stopPlayback(),this.goTo(this.index.count-1)},this.onHandleMove=e=>{let t=this.exportDrag,n=this.exportSelection;if(!t||t.kind===`crop`||n===null||t.track.width<=0)return;let{from:r,to:i}=this.window,a=Math.min(1,Math.max(0,(e.clientX-t.track.left)/t.track.width)),o=r+Math.round(a*(i-r));this.exportRange=t.kind===`start`?On(n,o,this.index.count):kn(n,o,this.index.count),this.scrubTo(o)},this.onCropDown=e=>{let t=this.exportCropAxis,n=e.currentTarget.parentElement;if(!t||!n||!this.frameSize)return;e.preventDefault(),e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId);let r=n.getBoundingClientRect(),i=_n(this.frameSize,this.exportAspect,this.exportCrop),a=t===`x`?r.width*(1-i.width/100):r.height*(1-i.height/100);this.exportDrag={kind:`crop`,from:t===`x`?e.clientX:e.clientY,crop:this.exportCrop,travel:a,axis:t}},this.onCropMove=e=>{let t=this.exportDrag;if(!t||t.kind!==`crop`||t.travel<=0)return;let n=(t.axis===`x`?e.clientX:e.clientY)-t.from;this.exportCrop=Math.min(100,Math.max(0,Math.round(t.crop+n/t.travel*100)))},this.endExportDrag=e=>{let t=this.exportDrag;this.exportDrag=void 0,t&&(e.type===`pointercancel`&&(t.kind===`crop`?this.exportCrop=t.crop:(this.exportRange=t.before,this.scrubTo(t.position))),t.kind!==`crop`&&this.loadPendingPosition())},this.toggleExport=()=>{this.exportOpen=!this.exportOpen,this.exportError=void 0,this.watching=!1,this.exportOpen?this.subscribeExport():this.unsubscribeExport()},this.openPlayer=()=>{this.playing=!1,this.stopPlayback(),this.watching=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(`.player-close`)?.focus())},this.closePlayer=()=>{this.watching=!1,this.updateComplete.then(()=>this.renderRoot.querySelector(`.export-watch`)?.focus())},this.onPlayerKey=e=>{e.key===`Escape`&&(e.stopPropagation(),this.closePlayer())},this.navigateInApp=e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let t=e.currentTarget.getAttribute(`href`);t&&(e.preventDefault(),history.pushState(null,``,t),window.dispatchEvent(new CustomEvent(`location-changed`,{detail:{replace:!1}})))},this.resolveColor=e=>{let t=document.createElement(`span`);t.style.display=`none`,t.style.color=e,this.renderRoot.appendChild(t);let n=getComputedStyle(t).color;return t.remove(),n||e},this.startExport=async()=>{let e=this.exportSelection;if(!this.hass?.callWS||!this.config||e===null)return;let t=Hn(this.config,this.index,e,{fps:this.exportFps,timestamp:this.exportStamp,timestampSize:this.exportSize.timestamp,readings:this.exportReadings,readingsSize:this.exportSize.readings,positions:this.exportPositions,aspect:this.exportAspect,cropPosition:this.exportCrop,every:this.exportEvery},this.language,this.resolveColor);if(t!==null){this.exportError=void 0;try{this.exportStatus=await this.hass.callWS({type:at,...t})}catch(e){this.exportError=this.exportErrorKey(e)}}},this.cancelExport=async()=>{if(this.hass?.callWS&&this.config)try{await this.hass.callWS({type:st,entity_id:this.config.camera_entity})}catch(e){this.exportError=this.exportErrorKey(e)}},this.markExportStart=()=>{let e=this.exportSelection;e&&(this.exportRange=On(e,this.position,this.index.count))},this.markExportEnd=()=>{let e=this.exportSelection;e&&(this.exportRange=kn(e,this.position,this.index.count))},this.onPickDate=e=>{let t=e.target.value;if(!t)return;let n=Ot(this.days,t);n>=0&&this.moveToDay(this.days[n])},this.closeFullscreen=()=>{let e=this.fullscreenLayer;e&&(this.fullscreenLayer=void 0,this.fullscreenControls=void 0,this.fullscreenFrame=void 0,this.fullscreenResize?.disconnect(),this.fullscreenResize=void 0,this.fullscreenRowWidth=0,this.zoom=Q,this.pointers.clear(),this.tapTimer!==void 0&&window.clearTimeout(this.tapTimer),this.tapTimer=void 0,e.remove(),this.renderRoot.querySelector(`.layers`)?.focus())},this.onZoomWheel=e=>{e.preventDefault();let{px:t,py:n,w:r,h:i}=this.framePoint(e.clientX,e.clientY),a=e.ctrlKey?e.deltaY*mi:e.deltaY;this.setZoom(Pr(this.zoom,Ir(a,e.deltaMode),t,n,r,i))},this.onZoomPointerDown=e=>{this.pointers.size===0&&(this.pointerMoved=!1,this.pointerTravel=0),this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),e.currentTarget.setPointerCapture?.(e.pointerId)},this.onZoomPointerMove=e=>{let t=this.pointers.get(e.pointerId);if(!t)return;let n={x:e.clientX,y:e.clientY};this.pointerTravel+=Math.hypot(n.x-t.x,n.y-t.y),this.pointerTravel>pi&&(this.pointerMoved=!0);let r=[...this.pointers].filter(([t])=>t!==e.pointerId);this.pointers.set(e.pointerId,n);let{w:i,h:a}=this.framePoint(0,0);if(r.length===0){this.zoom.scale>1&&this.setZoom(Fr(this.zoom,n.x-t.x,n.y-t.y,i,a));return}let o=r[0][1],s=Math.hypot(t.x-o.x,t.y-o.y),c=Math.hypot(n.x-o.x,n.y-o.y);if(s===0)return;let l=this.framePoint((n.x+o.x)/2,(n.y+o.y)/2),u=Pr(this.zoom,c/s,l.px,l.py,i,a);this.setZoom(Fr(u,(n.x-t.x)/2,(n.y-t.y)/2,i,a))},this.onZoomPointerUp=e=>{this.pointers.delete(e.pointerId)},this.onZoomTap=e=>{if(e.stopPropagation(),!this.pointerMoved){if(this.tapTimer!==void 0){window.clearTimeout(this.tapTimer),this.tapTimer=void 0;let{px:t,py:n,w:r,h:i}=this.framePoint(e.clientX,e.clientY);this.setZoom(this.zoom.scale>1?Q:Pr(Q,Mr,t,n,r,i))}else this.tapTimer=window.setTimeout(()=>{this.tapTimer=void 0,this.zoom.scale===1&&this.closeFullscreen()},hi)}},this.onFullscreenKey=e=>{let t=e.composedPath()[0]!==this.fullscreenLayer;if(e.key===`Escape`||e.key===`Enter`&&!t)e.preventDefault(),this.closeFullscreen();else if((e.key===`+`||e.key===`=`||e.key===`-`)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();let{w:t,h:n}=this.framePoint(0,0);this.setZoom(Pr(this.zoom,e.key===`-`?1/1.5:1.5,t/2,n/2,t,n))}else e.key===`0`&&!e.ctrlKey&&!e.metaKey?(e.preventDefault(),this.setZoom(Q)):e.key===` `&&!t?(e.preventDefault(),this.togglePlay()):(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&!t?(e.preventDefault(),this.stepBy(e.key===`ArrowLeft`?-1:1)):e.key===`Tab`&&this.trapTab(e)},this.onStageClick=e=>{let t=e.composedPath(),n=t.indexOf(e.currentTarget);(n===-1?t:t.slice(0,n)).some(e=>e instanceof HTMLElement&&(e.classList.contains(`controls`)||e.classList.contains(`player`)||e.classList.contains(`crop-window`)||e.classList.contains(`readout-row`)||e.classList.contains(`readout-fold`)))||this.activatePicture()}}static{this.styles=Le}setConfig(e){if(!e?.camera_entity)throw Error(H(`error.no_camera`,this.hass?.locale?.language));let t=this.config?.camera_entity;this.config=B({...e,entities:(e.entities??[]).filter(e=>e?.entity),entities_left:(e.entities_left??[]).filter(e=>e?.entity)}),this.speed=R.includes(this.config.speed)?this.config.speed:ui,this.looping=bi(this.config.camera_entity)??this.config.loop,this.config.camera_entity!==t&&(this.frameSize=null,this.applyAspect(wi(this.config.camera_entity))),this.ring=new Gt(Kt(this.speed))}static getConfigElement(){return document.createElement(`webcam-timelapse-card-editor`)}static getStubConfig(e){return{camera_entity:Object.keys(e.states).find(t=>t.startsWith(`camera.`)&&e.entities?.[t]?.platform===`webcam_timelapse`)??``}}getCardSize(){let[e,t]=this.stageAspect;return Math.ceil((525*t/e+84)/50)+(this.config?.title||this.config?.show_name?1:0)}getGridOptions(){return{columns:`full`,rows:`auto`,min_columns:6,min_rows:6}}get _fixedHeight(){return this.layout===`grid`&&typeof(this.config?.grid_options?.rows??this.getGridOptions().rows)==`number`}connectedCallback(){super.connectedCallback(),document.addEventListener(`visibilitychange`,this.onVisibilityChange),this.intersectionObserver=new IntersectionObserver(e=>{this.onScreen=e.some(e=>e.isIntersecting),this.reconcilePlayback(),this.loadedPosition!==void 0&&this.warmWindow()}),this.intersectionObserver.observe(this),this.resizeObserver=new ResizeObserver(e=>{let t=e[0]?.contentRect.width;t&&(this.trackWidth=t-vi)}),this.resizeObserver.observe(this),this.exportOpen&&this.subscribeExport(),this.hasUpdated&&this.hass&&this.config&&this.refreshIndex()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`visibilitychange`,this.onVisibilityChange),this.intersectionObserver?.disconnect(),this.resizeObserver?.disconnect(),this.stopPlayback(),this.indexTimer&&window.clearTimeout(this.indexTimer),this.scrubSettle&&window.clearTimeout(this.scrubSettle),this.ring.clear(),this.scrubbing=!1,this.warmToken++,this.warmedWindow=void 0,this.frames.clear(),this.smallFrames.clear(),this.unsubscribeExport(),this.watching=!1,this.closeFullscreen()}willUpdate(e){e.has(`hass`)&&this.hass&&this.index===Lt&&(this.refreshIndex(),this.refreshHistory())}reconcilePlayback(){this.playing&&this.visible&&this.onScreen?this.startPlayback():this.stopPlayback()}async refreshIndex(){if(this.hass?.callWS&&this.config){try{let e=await this.hass.callWS({type:rt,entity_id:this.config.camera_entity}),t=this.position>=this.index.count-1;this.index=e,this.present=zt(e),(t||this.position>=e.count)&&(this.position=Math.max(0,e.count-1)),await this.updateComplete,this.startAutoplayIfRequested()||this.swapInFrame(),this.refreshLuma(),this.indexError=void 0}catch(e){this.indexError=e instanceof Error?e.message:`Could not load the timeline.`}this.isConnected&&this.scheduleIndexRefresh()}}async refreshLuma(){let e=It(this.config?.deflicker??z.deflicker);if(!this.hass?.callWS||e===0||!this.config)this.gains=/* @__PURE__ */ new Float32Array;else{try{let t=await this.hass.callWS({type:it,entity_id:this.config.camera_entity});this.gains=Ft(t.luma,{...Nt,radius:e})}catch{this.gains=/* @__PURE__ */ new Float32Array}this.requestUpdate()}}async refreshHistory(){let e=nn(this.config);if(!this.hass||e.length===0)return;let t={};for(let n of e)n.time_attribute&&(t[n.entity]=n.time_attribute);let n=Math.max(this.config?.graph_hours??z.graph_hours,...e.map(e=>e.graph_hours??0)),r=this.index.retention_days>0?this.index.retention_days:this.index.t0===null?14:Math.ceil((Date.now()/1e3-this.index.t0)/86400);this.history=await Jn(this.hass,e.map(e=>e.entity),{days:r+1+Math.ceil(n/48),timeAttributes:t})}scheduleIndexRefresh(){this.indexTimer&&window.clearTimeout(this.indexTimer);let e=this.index.step*1e3+Math.random()*15e3;this.indexTimer=window.setTimeout(()=>void this.refreshIndex(),e)}get cadence(){return Yt(this.speed)}get frameDelay(){return this.cadence.frameDelay}get fadeDuration(){return $t(this.speed,this.frameDelay,{playing:this.playing,reducedMotion:jr()})}async runPlayback(e){let t=!1;for(;this.playToken===e&&this.playing;){if(t){let e=At(this.present,this.position,this.cadence.stride,this.window,this.looping);if(e===null){this.playing=!1;break}this.position=e}t=!0;let n=performance.now();if(await this.swapInFrame(),this.prefetchAhead(),this.playToken!==e)return;let r=this.frameDelay-(performance.now()-n);r>0&&await new Promise(e=>{window.setTimeout(e,r)})}}startPlayback(){if(this.playToken!==void 0)return;let e=++this.playCounter;this.playToken=e,this.runPlayback(e).finally(()=>{this.playToken===e&&(this.playToken=void 0)})}stopPlayback(){this.playToken=void 0}startAutoplayIfRequested(){return!this.autoplayPending||!Vt(this.index)||(this.autoplayPending=!1,this.preview||!Qt({configured:this.config?.autoplay??z.autoplay,reducedMotion:jr(),alreadyPlaying:this.playing}))?!1:(this.togglePlay(),!0)}renderLoopButton(){return A`<ha-icon-button
      class="loop ${this.looping?`on`:``}"
      .label=${this.t(this.looping?`controls.loop_off`:`controls.loop_on`)}
      aria-pressed=${this.looping?`true`:`false`}
      @click=${this.toggleLoop}
    >
      <ha-icon .icon=${this.looping?`mdi:repeat`:`mdi:repeat-off`}></ha-icon>
    </ha-icon-button>`}renderName(){let e=this.config;if(!e)return M;let t=e.show_name?this.hass?.states[e.camera_entity]?.attributes.friendly_name??e.camera_entity:void 0,n=e.title?.trim()||t;return n?A`<div class="name ${e.title_size}" title=${n}>${n}</div>`:M}goTo(e){this.position=Math.min(Math.max(e,0),Math.max(0,this.index.count-1)),this.swapInFrame(),this.prefetchAhead()}swapInFrame(){return this.swaps.request()}async performSwap(){let e=this.position,t=this.frameSources(e);if(t.length===0)return;let n=++this.frameGeneration,r=this.useLayerA?this.layerB:this.layerA;if(!r)return;let i=!1;for(let a of t){let t=a.archived?await this.cacheFor(a.width).get(a.url):a.url;if(t===null)continue;let o=new URL(t,document.baseURI).href;r.src=t;try{await r.decode()}catch{}let s=Zt({currentSrc:r.currentSrc,requested:o,complete:r.complete,naturalWidth:r.naturalWidth});if(s===`pending`&&!this.playing&&(await this.awaitLoad(r),s=Zt({currentSrc:r.currentSrc,requested:o,complete:r.complete,naturalWidth:r.naturalWidth})),s===`failed`)continue;if(s===`pending`){i=!0;continue}if(n!==this.frameGeneration)return;this.revealFrame(r,this.useLayerA?this.layerA:this.layerB),this.useLayerA=!this.useLayerA,this.shownSrc=r.src,this.updateFullscreen();let c=this.index.frame_size;c?this.noteFrameSize(c[0],c[1]):a.width===null&&this.noteFrameSize(r.naturalWidth,r.naturalHeight),this.loadedPosition=e,this.shownWidth=a.width,this.frameError=void 0,this.requestUpdate(),this.refineShown(),this.warmWindow();return}n===this.frameGeneration&&(this.playing||i||(this.frameError=t[0]?.url,this.requestUpdate()))}awaitLoad(e){return new Promise(t=>{let n,r=()=>{n!==void 0&&window.clearTimeout(n),e.removeEventListener(`load`,r),e.removeEventListener(`error`,r),t()};e.addEventListener(`load`,r),e.addEventListener(`error`,r),n=window.setTimeout(r,fi)})}revealFrame(e,t){let n=this.fadeDuration;t&&(t.style.transition=`none`,t.style.opacity=`1`,t.style.zIndex=`1`),e.style.zIndex=`2`,n===0?(e.style.transition=`none`,e.style.opacity=`1`):(e.style.transition=`none`,e.style.opacity=`0`,e.offsetWidth,e.style.transition=`opacity ${n}ms linear`,e.style.opacity=`1`)}frameSources(e){let t=[],n=Or(this.hass?.states[this.config.camera_entity]?.attributes.entity_picture);e>=this.index.count-1&&n&&t.push({url:n,archived:!1,width:null});let r=Rt(this.index,e);if(r){let e=fr(this.index.sizes??[],this.frameWidth,e=>this.cacheFor(e).has(X(r,e)),e=>this.cacheFor(e).requested(X(r,e)));t.push({url:X(r,e),archived:!0,width:e}),e!==null&&t.push({url:r,archived:!0,width:null})}return t}get frameWidth(){return dr({sizes:this.index.sizes??[],cssPixels:this.pictureCssWidth,pixelRatio:window.devicePixelRatio||1,playing:this.playing,speed:this.speed,fullscreen:this.showingFullscreen,scrubbing:this.scrubbing})}get pictureCssWidth(){if(!this.showingFullscreen)return this.trackWidth+vi;let[e,t]=this.frameSize??[16,9],n=this.fullscreenFrame?.getBoundingClientRect(),r=n?.width||window.innerWidth,i=n?.height||window.innerHeight;return Math.min(r,i*e/t)*this.zoom.scale}cacheFor(e){return e!==null&&e===this.warmWidth?this.smallFrames:this.frames}get warmWidth(){return this.index.sizes?.[0]??null}get showingFullscreen(){return this.fullscreenLayer!==void 0}refineShown(){let e=this.loadedPosition,t=this.frameWidth;e===void 0||this.playing||this.shownWidth===void 0||sr(this.shownWidth)>=sr(t)||this.refine(e,t)}async refine(e,t){let n=Rt(this.index,e);if(!n)return;let r=await this.cacheFor(t).get(X(n,t));if(r===null||this.position!==e||this.playing)return;let i=new Image;i.src=r,await i.decode().catch(()=>void 0),this.position!==e||this.playing||this.swapInFrame()}warmWindow(){let e=this.warmWidth;if(e===null||this.playing||this.scrubbing||!this.visible||!this.onScreen||Si())return;let{from:t,to:n}=this.window,r=`${t}-${n}@${e}`;if(this.warmedWindow===r)return;this.warmedWindow=r;let i=++this.warmToken,a=this.index,o=mr(t,n,this.position,e=>this.present[e]!==0),s=()=>i===this.warmToken&&this.index===a&&!this.playing&&!this.scrubbing&&this.visible&&this.onScreen,c=0,l=async()=>{for(;c<o.length&&s();){let t=Rt(a,o[c++]);t&&await this.smallFrames.get(X(t,e))}};Promise.all([l(),l()]).then(()=>{c<o.length&&this.warmedWindow===r&&i===this.warmToken&&(this.warmedWindow=void 0)})}prefetchAhead(){let e=Xt(this.present,this.position,Kt(this.speed),this.cadence.stride,this.prefetchedThrough),t=this.frameWidth;for(let n of e){let e=Rt(this.index,n);e&&this.cacheFor(t).get(X(e,t)).then(e=>{e&&this.ring.prefetch(e)}),this.prefetchedThrough=n}}scrubTo(e){this.position=e,this.pendingPosition=e,this.scrubbing=!0;let t=performance.now();t-this.lastScrubAt>=di&&(this.lastScrubAt=t,this.loadPendingPosition()),this.scrubSettle&&window.clearTimeout(this.scrubSettle),this.scrubSettle=window.setTimeout(()=>{this.scrubSettle=void 0,this.settleScrub()},di)}loadPendingPosition(){let e=this.pendingPosition;e!==void 0&&e!==this.loadedPosition&&this.goTo(e)}settleScrub(){this.scrubbing=!1,this.loadPendingPosition(),this.refineShown()}stepBy(e){let t=Bt(this.present,this.position+e,e);t!==null&&this.goTo(t)}get exportSelection(){let e=En(this.index);return e===null?null:this.exportRange===null?e:Dn(this.exportRange,this.index.count)}get exportRunning(){return this.exportStatus?.state===`running`}get exportSize(){return this.exportSizes[this.exportAspect]}setExportSize(e,t){this.exportSizes={...this.exportSizes,[this.exportAspect]:{...this.exportSize,[e]:t}}}noteFrameSize(e,t){if(e<=0||t<=0||this.frameSize?.[0]===e&&this.frameSize[1]===t)return;this.frameSize=[e,t];let n=Ei(e,t);this.applyAspect(n),this.config&&Ti(this.config.camera_entity,n)}applyAspect(e){e?this.style.setProperty(`--wtl-aspect`,e):this.style.removeProperty(`--wtl-aspect`);let[t,n]=(e??`4 / 3`).split(` / `).map(Number);this.stageAspect=[t||4,n||3]}get exportCropAxis(){return this.frameSize?gn(this.frameSize,this.exportAspect):null}onHandleDown(e,t){let n=e.currentTarget.parentElement;n&&!this.exportRunning&&(e.preventDefault(),e.currentTarget.setPointerCapture(e.pointerId),this.exportDrag={kind:t,track:n.getBoundingClientRect(),before:this.exportRange,position:this.position})}async subscribeExport(){this.unsubscribeExport();let e=this.hass?.connection;if(!e||!this.config)return;let t=++this.exportSubscription;try{let n=await e.subscribeMessage(e=>{t===this.exportSubscription&&this.onExportStatus(e)},{type:ot,entity_id:this.config.camera_entity});if(t!==this.exportSubscription){n();return}this.exportUnsubscribe=n}catch(e){t===this.exportSubscription&&(this.exportError=this.exportErrorKey(e))}}unsubscribeExport(){this.exportSubscription++;let e=this.exportUnsubscribe;this.exportUnsubscribe=void 0,e&&Promise.resolve(e()).catch(()=>void 0)}onExportStatus(e){this.exportStatus=e,e.state!==`done`||!e.result?(this.exportUrl=void 0,this.exportUrlFor=void 0,this.watching=!1):this.resolveExportUrl(e.result.media_content_id)}async resolveExportUrl(e){if(this.exportUrlFor!==e&&this.hass?.callWS){this.exportUrlFor=e,this.exportUrl=void 0;try{let t=await this.hass.callWS({type:ct,media_content_id:e});if(this.exportUrlFor!==e)return;this.exportUrl=this.hass.hassUrl?.(t.url)??t.url}catch{}}}renderPlayer(){return!this.watching||!this.exportUrl?M:A`<div class="player" role="group" aria-label=${this.t(`export.player`)} @keydown=${this.onPlayerKey}>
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
    </div>`}exportErrorKey(e){return(typeof e==`object`&&e&&`code`in e?String(e.code):``)||`unknown`}presetExport(e){this.exportRange=e===null?null:An(this.index,e)}exportErrorText(e,t){let n=this.t(`export.error.${e}`);return n.startsWith(`export.error.`)?t||this.t(`export.error.unknown`):n}get timeZone(){return this.hass?.config?.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get language(){return this.hass?.locale?.language??this.hass?.language??`en`}t(e,t){return t===void 0?H(e,this.language):H(e,this.language,`{v}`,t)}get atLive(){return this.position>=this.index.count-1}get days(){let e=[this.index.t0,this.index.count,this.index.step,JSON.stringify(this.index.gaps),this.timeZone].join(`|`);return this.daysCache?.key!==e&&(this.daysCache={key:e,days:Et(this.index,this.present,this.timeZone)}),this.daysCache.days}get window(){let e={from:0,to:Math.max(0,this.index.count-1)};if(!this.config?.day_timeline)return e;let t=this.days[Dt(this.days,this.position)];return t?{from:t.from,to:t.to}:e}shiftDay(e){let t=this.days,n=K(t,Dt(t,this.position)+e,e);n<0||this.moveToDay(t[n])}moveToDay(e){this.goTo(jt(this.index,this.present,e,this.position,this.timeZone))}openFullscreen(){if(this.fullscreenLayer||!this.shownSrc)return;let e=document.createElement(`div`);e.setAttribute(`role`,`dialog`),e.setAttribute(`aria-modal`,`true`),e.setAttribute(`aria-label`,this.t(`actions.show_fullscreen`)),e.tabIndex=-1,Object.assign(e.style,{position:`fixed`,inset:`0`,zIndex:`9999`,display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,background:`rgba(0, 0, 0, 0.92)`,cursor:`zoom-out`,outline:`none`,height:`100dvh`,boxSizing:`border-box`,padding:`env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)`});let t=document.createElement(`div`);Object.assign(t.style,{width:`100%`,flex:`1 1 0`,minHeight:`0`,overflow:`hidden`,touchAction:`none`,cursor:`zoom-in`});let n=document.createElement(`img`);n.alt=``,n.draggable=!1,Object.assign(n.style,{width:`100%`,height:`100%`,objectFit:`contain`,transformOrigin:`0 0`}),t.append(n),t.addEventListener(`wheel`,this.onZoomWheel,{passive:!1}),t.addEventListener(`pointerdown`,this.onZoomPointerDown),t.addEventListener(`pointermove`,this.onZoomPointerMove),t.addEventListener(`pointerup`,this.onZoomPointerUp),t.addEventListener(`pointercancel`,this.onZoomPointerUp),t.addEventListener(`click`,this.onZoomTap);let r=this.constructor.elementStyles,i=document.createElement(`div`);i.dataset.wtl=`close`,s(i.attachShadow({mode:`open`}),r),Object.assign(i.style,{position:`absolute`,top:`calc(var(--ha-space-2, 8px) + env(safe-area-inset-top, 0px))`,right:`calc(var(--ha-space-2, 8px) + env(safe-area-inset-right, 0px))`,width:`44px`,height:`44px`}),ke(A`<ha-icon-button
        class="fullscreen-close"
        .label=${this.t(`actions.close_fullscreen`)}
        @click=${e=>{e.stopPropagation(),this.closeFullscreen()}}
      >
        <ha-icon icon="mdi:close"></ha-icon>
      </ha-icon-button>`,i.shadowRoot,{host:this});let a=document.createElement(`div`);a.dataset.wtl=`caption`,Object.assign(a.style,{flex:`none`,color:`#fff`,font:`var(--ha-font-size-m, 14px) var(--ha-font-family-body, sans-serif)`,fontVariantNumeric:`tabular-nums`,padding:`var(--ha-space-2, 8px)`});let o=document.createElement(`div`);o.dataset.wtl=`controls`,s(o.attachShadow({mode:`open`}),r),Object.assign(o.style,{width:`min(calc(100% - 16px), 960px)`,boxSizing:`border-box`,padding:`var(--ha-space-1, 4px) var(--ha-space-2, 8px)`,marginBottom:`var(--ha-space-2, 8px)`,flex:`none`,borderRadius:`var(--ha-card-border-radius, 12px)`,background:`var(--card-background-color, #fff)`,cursor:`default`}),o.addEventListener(`click`,e=>e.stopPropagation()),e.append(t,a,o,i),e.addEventListener(`click`,this.closeFullscreen),e.addEventListener(`keydown`,this.onFullscreenKey),e.addEventListener(`wheel`,e=>e.preventDefault(),{passive:!1}),document.body.append(e),this.fullscreenLayer=e,this.fullscreenControls=o,this.fullscreenFrame=t,this.zoom=Q,this.fullscreenResize=new ResizeObserver(e=>{let t=Math.round(e[0]?.contentRect.width??0);t!==this.fullscreenRowWidth&&(this.fullscreenRowWidth=t,this.renderFullscreenControls())}),this.fullscreenResize.observe(o),this.refineShown(),this.warmWindow(),this.updateFullscreen(),this.renderFullscreenControls(),e.focus()}updated(e){super.updated(e),this.renderFullscreenControls()}renderFullscreenControls(){let e=this.fullscreenControls;if(!e?.shadowRoot||!this.config)return;let t=J(this.index,this.position),n=this.fullscreenRowWidth,r=n>0?Math.max(80,n-(n<300?_i:gi)):this.rulerWidth;ke(this.renderTimeRow(t,r),e.shadowRoot,{host:this})}setZoom(e){this.zoom=e;let t=this.fullscreenFrame,n=t?.querySelector(`img`);t&&n&&(n.style.transform=Lr(e),t.style.cursor=e.scale>1?`grab`:`zoom-in`)}framePoint(e,t){let n=this.fullscreenFrame.getBoundingClientRect();return{px:e-n.left,py:t-n.top,w:n.width,h:n.height}}trapTab(e){let t=[...this.fullscreenControls?.shadowRoot?.querySelectorAll(`ha-icon-button, input`)??[],...this.fullscreenLayer?.querySelector(`[data-wtl="close"]`)?.shadowRoot?.querySelectorAll(`ha-icon-button`)??[]],n=e.composedPath(),r=t.findIndex(e=>n.includes(e)),i=t.length-1,a=r<=0,o=r===-1||r===i;(e.shiftKey?!a:!o)||(e.preventDefault(),t[e.shiftKey?i:0]?.focus())}updateFullscreen(){let e=this.fullscreenLayer;if(!e||!this.shownSrc)return;let t=e.querySelector(`img`),n=e.querySelector(`[data-wtl="caption"]`);if(!t||!n)return;t.src!==this.shownSrc&&(t.src=this.shownSrc),t.style.filter=this.frameFilter;let r=J(this.index,this.position),i=this.config?.camera_entity??``;n.textContent=[this.config?.title??this.hass?.states[i]?.attributes.friendly_name,this.atLive?this.t(`badge.live`):r===null?``:wt(r,this.timeZone,this.language)].filter(Boolean).join(` · `)}get onGap(){return this.present.length>0&&!this.present[this.position]}render(){if(!this.config||!this.hass)return A`<ha-card></ha-card>`;let e=this.index.t0===null?null:this.index.t0+this.position*this.index.step;return this.config.camera_entity in this.hass.states?A`
      <ha-card class=${this._fixedHeight?`fixed-height`:``}>
        ${li(this.hass,{domain:`webcam_timelapse`,version:tt,name:`Webcam Timelapse`,preview:this.preview})}
        ${this.renderName()}
        ${this.renderStage(e)}
        ${this.renderMissingReadouts()}
        ${Vt(this.index)?this.config.day_timeline?A`${this.renderDayRow()}${this.renderTimeRow(e)}`:this.renderTimeline(e):M}
        ${Vt(this.index)&&this.config.show_export&&this.exportOpen?this.renderExport():M}
      </ha-card>
    `:A`
        <ha-card>
          ${li(this.hass,{domain:`webcam_timelapse`,version:tt,name:`Webcam Timelapse`,preview:this.preview})}
          ${this.renderName()}
          ${this.renderMissing([this.config.camera_entity])}
        </ha-card>
      `}renderMissing(e){return A`
      <div class="warning">
        <ha-alert alert-type="warning">${H(`common.entity_unavailable`,this.language,`{entity}`,e.join(`, `))}</ha-alert>
      </div>
    `}renderMissingReadouts(){if(!this.hass)return M;let e=this.hass.states,t=[...new Set(nn(this.config).map(e=>e.entity).filter(t=>!(t in e)))];return t.length===0?M:this.renderMissing(t)}get frameFilter(){let e=this.gains[this.position]??1,t=[];return e!==1&&t.push(`brightness(${e.toFixed(3)})`),this.onGap&&t.push(`grayscale(0.5)`,`brightness(0.5)`),t.length>0?t.join(` `):`none`}renderStage(e){return Vt(this.index)?A`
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
        ${this.frameError?A`<div class="empty">
              <div>${this.t(`empty.frame_failed`)}</div>
              <div class="detail">${this.frameError}</div>
            </div>`:M}
        ${e===null?M:A`<div class="stamp">
              <time datetime=${(/* @__PURE__ */ new Date(e*1e3)).toISOString()}>
                ${wt(e,this.timeZone,this.language)}
              </time>
            </div>`}
        ${e===null?M:this.renderReadouts(e)}
        ${this.onGap?A`<div class="badge gap">${this.t(`badge.gap`)}</div>`:this.atLive?A`<div class="badge live">${this.t(`badge.live`)}</div>`:M}
        ${this.config?.day_timeline?M:this.renderControls()}
        ${this.renderPlayer()}
      </div>
    `:A`
        <div class="stage">
          <div class="empty">
            ${this.indexError?A`
                  <div>${this.t(`empty.index_failed`)}</div>
                  <div class="detail">${this.indexError}</div>
                `:A`
                  <div>${this.t(`empty.no_frames`)}</div>
                  <div>${this.t(`empty.first_soon`)}</div>
                `}
          </div>
        </div>
      `}renderReadouts(e){let t=tn(this.config);return t.length===0?M:A`<div class="readouts ${t.length>1?`pair`:``}">
      ${t.map(t=>this.renderReadout(e,t))}
    </div>`}renderReadout(e,t){let n=`readout ${t.side===`left`?`left`:``}`;if(this.folded.has(t.side))return A`<div class="${n} folded">
        ${this.renderFoldToggle(t.side,!0)}
      </div>`;let r=t.entities,i=e*1e3,a=r.map(e=>{let t=this.history.get(e.entity)??[],n=Qn(t),r=Yn(t,i,n.staleAfter),a=e.name??this.hass?.states[e.entity]?.attributes.friendly_name??e.entity,o=e.unit??this.hass?.states[e.entity]?.attributes.unit_of_measurement??``,s=e.color??`var(--wtl-accent)`,c=r===null?`—`:`${r.value.toFixed(e.decimals??1)}${o?` ${o}`:``}`,l=this.config?Ge(e,this.config):z.graph_hours,u=e.graph===!0&&this.config?.show_graph===!0,d=u?er(t,i,l):[],f=u&&this.config?.show_sun===!0?this.nightsAround(i,l):[],p=u?or({points:d,at:i,hours:l,color:s,label:`${a} history`,quantum:n.quantum,nights:f}):null,m=p===null?0:ar(d),h=p===null?M:A`<div class="spark-scale">
            <span
              >${m===0?this.t(`spark.flat`):this.t(`spark.range`,`${kr(m)}${o?` ${o}`:``}`)}</span
            >
            <span>${Ar(l)}</span>
          </div>`,g=this.hass?.states[e.entity],_=e.show_icon&&g?A`<ha-state-icon
              class="readout-icon"
              style="color:${s}"
              .hass=${this.hass}
              .stateObj=${g}
            ></ha-state-icon>`:M;return A`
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
          ${r===null?M:A`<span class="readout-at"
                >${Tt(Math.round(r.at/1e3),this.timeZone,this.language)}</span
              >`}
        </div>
        ${p?A`<div class="spark-wrap">${p}${h}</div>`:M}
      `});return A`<div class=${n}>
      <div class="readout-head">
        ${t.title?A`<div class="readout-title">${t.title}</div>`:M}
        ${this.renderFoldToggle(t.side,!1)}
      </div>
      ${a}
    </div>`}nightsAround(e,t){let n=t*36e5/2;return this.nightsBetween(e-n,e+n)}nightsBetween(e,t){let n=this.hass?.config?.latitude,r=this.hass?.config?.longitude;if(n===void 0||r===void 0)return[];let i=`${e}|${t}|${n}|${r}`;return this.nightCache?.key!==i&&(this.nightCache={key:i,bands:Tr(e,t,n,r)}),this.nightCache.bands}renderFoldToggle(e,t){return A`<ha-icon-button
      class="readout-fold"
      .label=${this.t(t?`actions.show_readings`:`actions.hide_readings`)}
      aria-expanded=${t?`false`:`true`}
      @click=${()=>this.toggleFold(e)}
    >
      <ha-icon icon=${t?`mdi:eye-outline`:`mdi:eye-off-outline`}></ha-icon>
    </ha-icon-button>`}toggleFold(e){let t=new Set(this.folded);t.delete(e)||t.add(e),this.folded=t}fireMoreInfo(e){e&&this.dispatchEvent(new CustomEvent(`hass-more-info`,{detail:{entityId:e},bubbles:!0,composed:!0}))}onActivateKey(e,t){(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),t===this.config?.camera_entity?this.activatePicture():this.fireMoreInfo(t))}activatePicture(){this.config&&(this.config.tap_fullscreen?this.openFullscreen():this.fireMoreInfo(this.config.camera_entity))}renderTransport(e,t){return A`<ha-icon-button
        class="step"
        .label=${this.t(`controls.previous`)}
        @click=${()=>this.stepBy(-1)}
      >
        <ha-icon icon=${e}></ha-icon>
      </ha-icon-button>
      <ha-icon-button
        class="play"
        .label=${this.playing?this.t(`controls.pause`):this.t(`controls.play`)}
        @click=${this.togglePlay}
      >
        <ha-icon .icon=${this.playing?`mdi:pause`:`mdi:play`}></ha-icon>
      </ha-icon-button>
      <ha-icon-button class="step" .label=${this.t(`controls.next`)} @click=${()=>this.stepBy(1)}>
        <ha-icon icon=${t}></ha-icon>
      </ha-icon-button>`}renderControls(){return A`
      <div class="controls">
        ${this.renderTransport(`mdi:skip-previous`,`mdi:skip-next`)}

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
        ${this.config?.show_export===!0?A`<ha-icon-button
                .label=${this.t(this.exportOpen?`export.close`:`export.open`)}
                @click=${this.toggleExport}
              >
                <ha-icon .icon=${this.exportOpen?`mdi:close`:`mdi:movie-open-outline`}></ha-icon>
              </ha-icon-button>`:M}
      </div>
    `}renderDayRow(){let e=this.days,t=Dt(e,this.position),n=e[t],r=e[K(e,0,1)],i=e[K(e,e.length-1,-1)];return A`
      <div class="dayrow">
        <ha-icon-button
          class="day-step"
          .label=${this.t(`controls.previous_day`)}
          .disabled=${K(e,t-1,-1)<0}
          @click=${()=>this.shiftDay(-1)}
        >
          <ha-icon icon="mdi:chevron-left"></ha-icon>
        </ha-icon-button>
        <input
          class="day-picker"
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
          .disabled=${K(e,t+1,1)<0}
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
        ${this.config?.show_export===!0?A`<ha-icon-button
                class="export-toggle"
                .label=${this.t(this.exportOpen?`export.close`:`export.open`)}
                @click=${this.toggleExport}
              >
                <ha-icon .icon=${this.exportOpen?`mdi:close`:`mdi:movie-open-outline`}></ha-icon>
              </ha-icon-button>`:M}
      </div>
    `}renderTimeRow(e,t=this.rulerWidth){return A`
      <div class="timerow">
        ${this.renderTransport(`mdi:chevron-left`,`mdi:chevron-right`)}
        ${this.renderTimeline(e,t)}
        <span class="clock">
          ${e===null?`–`:Tt(e,this.timeZone,this.language)}
        </span>
      </div>
    `}renderTimeline(e,t=this.rulerWidth){let{from:n,to:r}=this.window,i=this.config?.day_timeline===!0,a=i?Mt(this.index,n,r):this.index,o=Math.max(1,a.count-1),s=(this.position-n)/o*100,c=this.config?.show_dayticks===!0,{days:l,times:u}=c?this.rulerFor(a,t):{days:[],times:[]},d=this.config?.show_sun===!0&&this.index.t0!==null?this.nightsBetween((this.index.t0+n*this.index.step)*1e3,(this.index.t0+(n+o)*this.index.step)*1e3):[];return A`
      <div class="timeline">
        ${c&&!i?A`<div class="band dates" aria-hidden="true">
              ${l.map(e=>e.label?A`<span class="lab date" style="left:${e.left}%"
                      >${e.label}</span
                    >`:M)}
            </div>`:M}

        <div class="track">
          ${d.length>0?A`<div class="nights" aria-hidden="true">
                ${d.map(e=>A`<span
                      class="night"
                      style="left:${(e.left*100).toFixed(3)}%;width:${(e.width*100).toFixed(3)}%"
                    ></span>`)}
              </div>`:M}
          ${this.renderExportBand()}
          ${c?A`<div class="marks" aria-hidden="true">
                ${u.map(e=>A`<span class="mark" style="left:${e.left}%"></span>`)}
                ${l.map(e=>A`<span
                      class="mark ${e.isMonthStart?`month`:`day`}"
                      style="left:${e.left}%"
                    ></span>`)}
              </div>`:M}
          <div class="rail"></div>
        <div class="fill" style="width:${s}%"></div>
        ${a.gaps.map(([e,t])=>A`<div
            class="gap-run"
            style="left:${e/o*100}%;width:${t/o*100}%"
          ></div>`)}
        <input
          type="range"
          min=${n}
          max=${r}
          step="1"
          .value=${String(this.position)}
          aria-label=${this.t(`track.label`)}
          aria-valuetext=${e===null?``:wt(e,this.timeZone,this.language)}
          @input=${this.onScrub}
          @change=${this.onScrubCommit}
          />
          ${this.renderExportHandles()}
        </div>

        ${c?A`<div class="band times" aria-hidden="true">
              ${u.map(e=>e.label?A`<span class="lab time" style="left:${e.left}%"
                      >${e.label}</span
                    >`:M)}
            </div>`:M}
      </div>
    `}renderExportBand(){let e=this.exportOpen?this.exportSelection:null;if(e===null)return M;let t=this.bandOnTrack(e);return t===null?M:A`<div
      class="export-band"
      role="img"
      aria-label=${this.t(`export.band`)}
      style="left:${t.left.toFixed(3)}%;width:${t.width.toFixed(3)}%"
    ></div>`}bandOnTrack(e){let{from:t,to:n}=this.window;return e.end<t||e.start>n?null:Pn({start:Math.max(e.start,t)-t,end:Math.min(e.end,n)-t},n-t+1)}renderExport(){return A`<div class="export">${this.renderExportPanel()}</div>`}renderExportPanel(){let e=this.exportSelection;if(e===null)return M;let t=e=>wt(this.index.t0+e*this.index.step,this.timeZone,this.language),n=yn(Mn(this.present,e),this.exportEvery),r=this.exportRunning,i=nn(this.config).length>0,a=Tn.filter(e=>jn(this.index,e));return A`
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

        ${a.length>0?A`<div class="export-row">
              ${a.map(e=>A`<button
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
            </div>`:M}

        <div class="export-row" role="group" aria-label=${this.t(`export.fps`)}>
          <span class="export-label">${this.t(`export.fps`)}</span>
          ${rn.map(e=>A`<button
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
          ${pn.map(e=>A`<button
                class="export-chip"
                aria-pressed=${this.exportEvery===e?`true`:`false`}
                ?disabled=${r}
                @click=${()=>{this.exportEvery=e}}
              >
                ${e===1?this.t(`export.every_all`):this.t(`export.every_n`,String(e))}
              </button>`)}
        </div>
        ${this.exportEvery>1?A`<p class="export-hint">${this.t(`export.every_hint`)}</p>`:M}

        ${this.renderExportFormat(r)}

        ${this.exportAspect===`9:16`||this.exportAspect===`1:1`?A`<p class="export-hint">${this.t(`export.sizes_hint`)}</p>`:M}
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
          ${this.exportStamp?this.renderExportSize(sn,this.exportSize.timestamp,r,e=>{this.setExportSize(`timestamp`,e)}):M}
        </div>
        ${i?A`<div class="export-row">
                <label class="export-check">
                  <input
                    type="checkbox"
                    .checked=${this.exportReadings}
                    ?disabled=${r}
                    @change=${e=>{this.exportReadings=e.target.checked}}
                  />
                  ${this.t(`export.readings`)}
                </label>
                ${this.exportReadings?this.renderExportSize(on,this.exportSize.readings,r,e=>{this.setExportSize(`readings`,e)}):M}
              </div>
              ${this.exportReadings?this.renderExportPositions(r):M}`:M}

        ${this.renderExportSummary(n)}

        ${r?M:A`<div class="export-row">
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
        ${this.exportStatus?.folder?A`<div class="export-folder">
              <span>${this.t(`export.folder`,this.exportStatus.folder)}</span>
              ${this.exportStatus.folder_media_id?A`<a
                      class="export-browse"
                      href=${In(this.exportStatus.folder_media_id)}
                      @click=${this.navigateInApp}
                      >${this.t(`export.browse`)}</a
                    >`:M}
            </div>`:M}
      </div>
    `}renderExportFormat(e){let t=this.frameSize,n=this.exportCropAxis,r=t?vn(t,this.exportAspect,this.exportCrop):null,i=this.exportAspect===`native`?this.t(`export.format_native`):n===null?this.t(`export.format_same`):this.t(`export.format_crop`),a=n!==null&&r!==null&&Math.min(...r)<720,o=n===`y`?[`top`,`bottom`]:[`left`,`right`];return A`<div class="export-format">
      <span class="export-label" id="export-format-label">${this.t(`export.format`)}</span>
      <div class="export-tiles" role="group" aria-labelledby="export-format-label">
        ${cn.map(n=>A`<button
              class="export-tile"
              aria-pressed=${this.exportAspect===n?`true`:`false`}
              ?disabled=${e}
              @click=${()=>{this.exportAspect=n,this.exportCrop=50}}
            >
              <ha-icon icon=${dn[n]} aria-hidden="true"></ha-icon>
              <span>${this.t(`export.aspects.${n===`native`?`native`:n.replace(`:`,`_`)}`)}</span>
              <span class="export-ratio">
                ${n===`native`?t?wn(t):``:n}
              </span>
            </button>`)}
      </div>
      <p class="export-hint">${i}</p>
      ${n===null?M:A`<div class="export-crop">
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
      ${a&&r?A`<p class="export-note" role="status">
            <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
            <span>${this.t(`export.soft_crop`,`${r[0]} × ${r[1]}`)}</span>
          </p>`:M}
    </div>`}renderExportSummary(e){if(e===0)return A`<div class="export-summary">${this.t(`export.summary_empty`)}</div>`;let t=this.frameSize,n=t?Sn(e,vn(t,this.exportAspect,this.exportCrop)):null,r=this.exportStatus?.free_bytes,i=n!==null&&typeof r==`number`&&r-n.high<524288e3;return A`<dl class="export-stats">
        <div>
          <dt>${this.t(`export.frames`)}</dt>
          <dd>${e.toLocaleString(this.language)}</dd>
        </div>
        <div>
          <dt>${this.t(`export.length`)}</dt>
          <dd>${Fn(e/this.exportFps)}</dd>
        </div>
        <div>
          <dt>${this.t(`export.file_size`)}</dt>
          <dd>${n?this.t(`export.about`,Ln(n.bytes)):`–`}</dd>
        </div>
      </dl>
      ${n?A`<p class="export-hint">
            ${this.t(`export.size_estimate`).replace(`{low}`,Ln(n.low)).replace(`{high}`,Ln(n.high))}
          </p>`:M}
      ${i&&typeof r==`number`?A`<p class="export-warning" role="status">
            ${this.t(`export.low_disk`,Ln(r))}
          </p>`:M}`}renderCropMask(){let e=this.frameSize;if(!this.exportOpen||!e||this.exportCropAxis===null)return M;let t=_n(e,this.exportAspect,this.exportCrop);return A`<div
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
    </div>`}renderExportHandles(){let e=this.exportOpen?this.exportSelection:null;if(e===null||this.exportRunning)return M;let t=this.bandOnTrack(e);if(t===null)return M;let n=(e,t)=>A`<span
        class="export-handle ${e}"
        aria-hidden="true"
        style="left:${t.toFixed(3)}%"
        @pointerdown=${t=>this.onHandleDown(t,e)}
        @pointermove=${this.onHandleMove}
        @pointerup=${this.endExportDrag}
        @pointercancel=${this.endExportDrag}
      ></span>`;return A`${n(`start`,t.left)}${n(`end`,t.left+t.width)}`}renderExportSize(e,t,n,r){let i=this.t(`export.size_value`,String(t));return A`<label class="export-size">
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
    </label>`}renderExportPositions(e){let t=tn(this.config);return t.map(n=>{let r=this.exportPositions[n.side]??n.side,i=t.length===1?this.t(`export.position`):n.title??this.t(n.side===`left`?`export.block_left`:`export.block_right`);return A`<div class="export-row" role="group" aria-label=${i}>
        <span class="export-label">${i}</span>
        ${an.map(t=>A`<button
              class="export-chip"
              aria-pressed=${r===t?`true`:`false`}
              ?disabled=${e}
              @click=${()=>{this.exportPositions={...this.exportPositions,[n.side]:t}}}
            >
              ${this.t(`export.positions.${t}`)}
            </button>`)}
      </div>`})}renderExportStatus(){if(this.exportError)return A`<div class="export-status" role="alert">
        <span class="export-error">${this.exportErrorText(this.exportError)}</span>
      </div>`;let e=this.exportStatus;if(!e||e.state===`idle`)return M;if(e.state===`running`){let t=Rn(e);return A`<div class="export-status" role="status">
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
      </div>`}if(e.state===`done`&&e.result){let t=e.result;return A`<div class="export-status" role="status">
        <span>
          ${this.t(`export.done`)} · ${Fn(t.duration)} ·
          ${Ln(t.size_bytes)}
        </span>
        <span class="detail">${this.t(`export.saved`,t.path)}</span>
        ${this.exportUrl?A`<span class="export-links">
              <button class="export-watch" type="button" @click=${this.openPlayer}>
                <ha-icon icon="mdi:play-circle-outline"></ha-icon>
                ${this.t(`export.watch`)}
              </button>
              <a class="export-download" href=${this.exportUrl} download=${t.file_name}>
                <ha-icon icon="mdi:download"></ha-icon>
                ${this.t(`export.download`)}
              </a>
            </span>`:M}
      </div>`}return e.state===`cancelled`?A`<div class="export-status" role="status">
        <span class="detail">${this.t(`export.cancelled`)}</span>
      </div>`:A`<div class="export-status" role="alert">
      <span class="export-error"
        >${this.exportErrorText(e.error??`unknown`,e.message)}</span
      >
    </div>`}get rulerWidth(){if(!this.config?.day_timeline)return this.trackWidth;let e=this.trackWidth+vi<300?_i:gi;return Math.max(80,this.trackWidth-e)}rulerFor(e,t){let n=[e.t0,e.count,e.step,Math.round(t),this.timeZone,this.language].join(`|`),r=this.rulerCache.find(e=>e.key===n);if(r)return r;let i={key:n,days:_t(e,this.timeZone,this.language,t),times:Ct(e,this.timeZone,this.language,t)};return this.rulerCache=[i,...this.rulerCache].slice(0,2),i}};U([I({attribute:!1})],$.prototype,`hass`,void 0),U([I({reflect:!0})],$.prototype,`layout`,void 0),U([I({type:Boolean})],$.prototype,`preview`,void 0),U([L()],$.prototype,`config`,void 0),U([L()],$.prototype,`index`,void 0),U([L()],$.prototype,`position`,void 0),U([L()],$.prototype,`playing`,void 0),U([L()],$.prototype,`speed`,void 0),U([L()],$.prototype,`looping`,void 0),U([L()],$.prototype,`trackWidth`,void 0),U([L()],$.prototype,`indexError`,void 0),U([L()],$.prototype,`frameError`,void 0),U([L()],$.prototype,`history`,void 0),U([L()],$.prototype,`folded`,void 0),U([L()],$.prototype,`exportOpen`,void 0),U([L()],$.prototype,`exportRange`,void 0),U([L()],$.prototype,`exportFps`,void 0),U([L()],$.prototype,`exportStamp`,void 0),U([L()],$.prototype,`exportReadings`,void 0),U([L()],$.prototype,`exportAspect`,void 0),U([L()],$.prototype,`exportCrop`,void 0),U([L()],$.prototype,`exportEvery`,void 0),U([L()],$.prototype,`exportSizes`,void 0),U([L()],$.prototype,`frameSize`,void 0),U([L()],$.prototype,`exportPositions`,void 0),U([L()],$.prototype,`exportStatus`,void 0),U([L()],$.prototype,`exportError`,void 0),U([L()],$.prototype,`exportUrl`,void 0),U([L()],$.prototype,`watching`,void 0),U([Ie(`img.layer.a`)],$.prototype,`layerA`,void 0),U([Ie(`img.layer.b`)],$.prototype,`layerB`,void 0),$=U([Me(nt)],$);var Di=window;Di.customCards=Di.customCards??[],Di.customCards.push({type:nt,name:`Webcam Timelapse`,description:`Scrub and play back an archived still-image webcam.`,preview:!0,documentationURL:`https://github.com/rolandzeiner/webcam-timelapse`,getEntitySuggestion:(e,t)=>!t.startsWith(`camera.`)||e.entities?.[t]?.platform!==`webcam_timelapse`?null:{config:{type:`custom:${nt}`,camera_entity:t}}});export{$ as WebcamTimelapseCard,Ei as aspectOf};