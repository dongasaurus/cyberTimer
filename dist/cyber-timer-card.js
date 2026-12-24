var ye=Object.defineProperty;var Ae=(s,t,e)=>t in s?ye(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var F=(s,t,e)=>Ae(s,typeof t!="symbol"?t+"":t,e);/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var Z=globalThis,$=Z.ShadowRoot&&(Z.ShadyCSS===void 0||Z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,mt=Symbol(),Dt=new WeakMap,L=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==mt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if($&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=Dt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Dt.set(e,t))}return t}toString(){return this.cssText}},Rt=s=>new L(typeof s=="string"?s:s+"",void 0,mt),S=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,n,r)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new L(e,s,mt)},Ft=(s,t)=>{if($)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),n=Z.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=e.cssText,s.appendChild(i)}},ft=$?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return Rt(e)})(s):s;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{is:xe,defineProperty:we,getOwnPropertyDescriptor:Ee,getOwnPropertyNames:Se,getOwnPropertySymbols:ke,getPrototypeOf:Ce}=Object,X=globalThis,Nt=X.trustedTypes,Te=Nt?Nt.emptyScript:"",Pe=X.reactiveElementPolyfillSupport,V=(s,t)=>s,gt={toAttribute(s,t){switch(t){case Boolean:s=s?Te:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},jt=(s,t)=>!xe(s,t),Ht={attribute:!0,type:String,converter:gt,reflect:!1,useDefault:!1,hasChanged:jt};Symbol.metadata??=Symbol("metadata"),X.litPropertyMetadata??=new WeakMap;var x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Ht){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),n=this.getPropertyDescriptor(t,i,e);n!==void 0&&we(this.prototype,t,n)}}static getPropertyDescriptor(t,e,i){let{get:n,set:r}=Ee(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:n,set(a){let l=n?.call(this);r?.call(this,a),this.requestUpdate(t,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Ht}static _$Ei(){if(this.hasOwnProperty(V("elementProperties")))return;let t=Ce(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(V("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(V("properties"))){let e=this.properties,i=[...Se(e),...ke(e)];for(let n of i)this.createProperty(n,e[n])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,n]of e)this.elementProperties.set(i,n)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let n=this._$Eu(e,i);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let n of i)e.unshift(ft(n))}else t!==void 0&&e.push(ft(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ft(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),n=this.constructor._$Eu(t,i);if(n!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:gt).toAttribute(e,i.type);this._$Em=t,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(t,e){let i=this.constructor,n=i._$Eh.get(t);if(n!==void 0&&this._$Em!==n){let r=i.getPropertyOptions(n),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:gt;this._$Em=n;let l=a.fromAttribute(e,r.type);this[n]=l??this._$Ej?.get(n)??l,this._$Em=null}}requestUpdate(t,e,i,n=!1,r){if(t!==void 0){let a=this.constructor;if(n===!1&&(r=this[t]),i??=a.getPropertyOptions(t),!((i.hasChanged??jt)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:n,wrapped:r},a){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),n===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[n,r]of i){let{wrapped:a}=r,l=this[n];a!==!0||this._$AL.has(n)||l===void 0||this.C(n,void 0,r,l)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[V("elementProperties")]=new Map,x[V("finalized")]=new Map,Pe?.({ReactiveElement:x}),(X.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var vt=globalThis,Bt=s=>s,tt=vt.trustedTypes,Lt=tt?tt.createPolicy("lit-html",{createHTML:s=>s}):void 0,yt="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,At="?"+w,Me=`<${At}>`,P=document,Y=()=>P.createComment(""),W=s=>s===null||typeof s!="object"&&typeof s!="function",xt=Array.isArray,zt=s=>xt(s)||typeof s?.[Symbol.iterator]=="function",bt=`[ 	
\f\r]`,O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Vt=/-->/g,Ot=/>/g,C=RegExp(`>|${bt}(?:([^\\s"'>=/]+)(${bt}*=${bt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Yt=/'/g,Wt=/"/g,qt=/^(?:script|style|textarea|title)$/i,wt=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),u=wt(1),v=wt(2),Ze=wt(3),b=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),Qt=new WeakMap,T=P.createTreeWalker(P,129);function Jt(s,t){if(!xt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Lt!==void 0?Lt.createHTML(t):t}var Kt=(s,t)=>{let e=s.length-1,i=[],n,r=t===2?"<svg>":t===3?"<math>":"",a=O;for(let l=0;l<e;l++){let o=s[l],c,f,h=-1,m=0;for(;m<o.length&&(a.lastIndex=m,f=a.exec(o),f!==null);)m=a.lastIndex,a===O?f[1]==="!--"?a=Vt:f[1]!==void 0?a=Ot:f[2]!==void 0?(qt.test(f[2])&&(n=RegExp("</"+f[2],"g")),a=C):f[3]!==void 0&&(a=C):a===C?f[0]===">"?(a=n??O,h=-1):f[1]===void 0?h=-2:(h=a.lastIndex-f[2].length,c=f[1],a=f[3]===void 0?C:f[3]==='"'?Wt:Yt):a===Wt||a===Yt?a=C:a===Vt||a===Ot?a=O:(a=C,n=void 0);let p=a===C&&s[l+1].startsWith("/>")?" ":"";r+=a===O?o+Me:h>=0?(i.push(c),o.slice(0,h)+yt+o.slice(h)+w+p):o+w+(h===-2?l:p)}return[Jt(s,r+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},Q=class s{constructor({strings:t,_$litType$:e},i){let n;this.parts=[];let r=0,a=0,l=t.length-1,o=this.parts,[c,f]=Kt(t,e);if(this.el=s.createElement(c,i),T.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(n=T.nextNode())!==null&&o.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(let h of n.getAttributeNames())if(h.endsWith(yt)){let m=f[a++],p=n.getAttribute(h).split(w),g=/([.?@])?(.*)/.exec(m);o.push({type:1,index:r,name:g[2],strings:p,ctor:g[1]==="."?it:g[1]==="?"?st:g[1]==="@"?nt:U}),n.removeAttribute(h)}else h.startsWith(w)&&(o.push({type:6,index:r}),n.removeAttribute(h));if(qt.test(n.tagName)){let h=n.textContent.split(w),m=h.length-1;if(m>0){n.textContent=tt?tt.emptyScript:"";for(let p=0;p<m;p++)n.append(h[p],Y()),T.nextNode(),o.push({type:2,index:++r});n.append(h[m],Y())}}}else if(n.nodeType===8)if(n.data===At)o.push({type:2,index:r});else{let h=-1;for(;(h=n.data.indexOf(w,h+1))!==-1;)o.push({type:7,index:r}),h+=w.length-1}r++}}static createElement(t,e){let i=P.createElement("template");return i.innerHTML=t,i}};function M(s,t,e=s,i){if(t===b)return t;let n=i!==void 0?e._$Co?.[i]:e._$Cl,r=W(t)?void 0:t._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=n:e._$Cl=n),n!==void 0&&(t=M(s,n._$AS(s,t.values),n,i)),t}var et=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,n=(t?.creationScope??P).importNode(e,!0);T.currentNode=n;let r=T.nextNode(),a=0,l=0,o=i[0];for(;o!==void 0;){if(a===o.index){let c;o.type===2?c=new N(r,r.nextSibling,this,t):o.type===1?c=new o.ctor(r,o.name,o.strings,this,t):o.type===6&&(c=new rt(r,this,t)),this._$AV.push(c),o=i[++l]}a!==o?.index&&(r=T.nextNode(),a++)}return T.currentNode=P,n}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},N=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,n){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=M(this,t,e),W(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==b&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):zt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&W(this._$AH)?this._$AA.nextSibling.data=t:this.T(P.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,n=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=Q.createElement(Jt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(e);else{let r=new et(n,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=Qt.get(t.strings);return e===void 0&&Qt.set(t.strings,e=new Q(t)),e}k(t){xt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,n=0;for(let r of t)n===e.length?e.push(i=new s(this.O(Y()),this.O(Y()),this,this.options)):i=e[n],i._$AI(r),n++;n<e.length&&(this._$AR(i&&i._$AB.nextSibling,n),e.length=n)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Bt(t).nextSibling;Bt(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},U=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,n,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=e,this._$AM=n,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=d}_$AI(t,e=this,i,n){let r=this.strings,a=!1;if(r===void 0)t=M(this,t,e,0),a=!W(t)||t!==this._$AH&&t!==b,a&&(this._$AH=t);else{let l=t,o,c;for(t=r[0],o=0;o<r.length-1;o++)c=M(this,l[i+o],e,o),c===b&&(c=this._$AH[o]),a||=!W(c)||c!==this._$AH[o],c===d?t=d:t!==d&&(t+=(c??"")+r[o+1]),this._$AH[o]=c}a&&!n&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},it=class extends U{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}},st=class extends U{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}},nt=class extends U{constructor(t,e,i,n,r){super(t,e,i,n,r),this.type=5}_$AI(t,e=this){if((t=M(this,t,e,0)??d)===b)return;let i=this._$AH,n=t===d&&i!==d||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==d&&(i===d||n);n&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},rt=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){M(this,t)}},Gt={M:yt,P:w,A:At,C:1,L:Kt,R:et,D:zt,V:M,I:N,H:U,N:st,U:nt,B:it,F:rt},Ue=vt.litHtmlPolyfillSupport;Ue?.(Q,N),(vt.litHtmlVersions??=[]).push("3.3.3");var Zt=(s,t,e)=>{let i=e?.renderBefore??t,n=i._$litPart$;if(n===void 0){let r=e?.renderBefore??null;i._$litPart$=n=new N(t.insertBefore(Y(),r),r,void 0,e??{})}return n._$AI(s),n};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var Et=globalThis,A=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Zt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return b}};A._$litElement$=!0,A.finalized=!0,Et.litElementHydrateSupport?.({LitElement:A});var _e=Et.litElementPolyfillSupport;_e?.({LitElement:A});(Et.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2022 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var E={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},at=s=>(...t)=>({_$litDirective$:s,values:t}),H=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{I:Ie}=Gt,$t=s=>s;var te=s=>s.strings===void 0,Xt=()=>document.createComment(""),j=(s,t,e)=>{let i=s._$AA.parentNode,n=t===void 0?s._$AB:t._$AA;if(e===void 0){let r=i.insertBefore(Xt(),n),a=i.insertBefore(Xt(),n);e=new Ie(r,a,s,s.options)}else{let r=e._$AB.nextSibling,a=e._$AM,l=a!==s;if(l){let o;e._$AQ?.(s),e._$AM=s,e._$AP!==void 0&&(o=s._$AU)!==a._$AU&&e._$AP(o)}if(r!==n||l){let o=e._$AA;for(;o!==r;){let c=$t(o).nextSibling;$t(i).insertBefore(o,n),o=c}}}return e},k=(s,t,e=s)=>(s._$AI(t,e),s),De={},ot=(s,t=De)=>s._$AH=t,ee=s=>s._$AH,lt=s=>{s._$AR(),s._$AA.remove()};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var ie=(s,t,e)=>{let i=new Map;for(let n=t;n<=e;n++)i.set(s[n],n);return i},se=at(class extends H{constructor(s){if(super(s),s.type!==E.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,t,e){let i;e===void 0?e=t:t!==void 0&&(i=t);let n=[],r=[],a=0;for(let l of s)n[a]=i?i(l,a):a,r[a]=e(l,a),a++;return{values:r,keys:n}}render(s,t,e){return this.dt(s,t,e).values}update(s,[t,e,i]){let n=ee(s),{values:r,keys:a}=this.dt(t,e,i);if(!Array.isArray(n))return this.ut=a,r;let l=this.ut??=[],o=[],c,f,h=0,m=n.length-1,p=0,g=r.length-1;for(;h<=m&&p<=g;)if(n[h]===null)h++;else if(n[m]===null)m--;else if(l[h]===a[p])o[p]=k(n[h],r[p]),h++,p++;else if(l[m]===a[g])o[g]=k(n[m],r[g]),m--,g--;else if(l[h]===a[g])o[g]=k(n[h],r[g]),j(s,o[g+1],n[h]),h++,g--;else if(l[m]===a[p])o[p]=k(n[m],r[p]),j(s,n[h],n[m]),m--,p++;else if(c===void 0&&(c=ie(a,p,g),f=ie(l,h,m)),c.has(l[h]))if(c.has(l[m])){let y=f.get(a[p]),D=y!==void 0?n[y]:null;if(D===null){let R=j(s,n[h]);k(R,r[p]),o[p]=R}else o[p]=k(D,r[p]),j(s,n[h],D),n[y]=null;p++}else lt(n[m]),m--;else lt(n[h]),h++;for(;p<=g;){let y=j(s,o[g+1]);k(y,r[p]),o[p++]=y}for(;h<=m;){let y=n[h++];y!==null&&lt(y)}return this.ut=a,ot(s,o),b}});var St="1.2.0";/*! Chakra Petch: Copyright 2018 The Chakra Petch Project Authors (https://github.com/m4rc1e/Chakra-Petch.git)
    SIL Open Font License 1.1: https://openfontlicense.org */var Fe=`
@font-face {
  font-family: 'Chakra Petch';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(data:font/woff2;base64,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) format('woff2');
}
@font-face {
  font-family: 'Chakra Petch';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(data:font/woff2;base64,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) format('woff2');
}
`;function ne(s=document){if(s.getElementById("cyber-timer-font"))return;let t=s.createElement("style");t.id="cyber-timer-font",t.textContent=Fe,s.head.append(t)}/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var re=at(class extends H{constructor(s){if(super(s),s.type!==E.PROPERTY&&s.type!==E.ATTRIBUTE&&s.type!==E.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!te(s))throw Error("`live` bindings can only contain a single expression")}render(s){return s}update(s,[t]){if(t===b||t===d)return t;let e=s.element,i=s.name;if(s.type===E.PROPERTY){if(t===e[i])return b}else if(s.type===E.BOOLEAN_ATTRIBUTE){if(!!t===e.hasAttribute(i))return b}else if(s.type===E.ATTRIBUTE&&e.getAttribute(i)===t+"")return b;return ot(s),t}});var Ne={body:"M0 -23A31 31 0 0 1 0 39A31 31 0 0 1 0 -23Z",bell:"M-14 0A14 14 0 0 1 14 0Z",waves:"M-42 21A44 44 0 0 1 -42 -5M-51 27A55 55 0 0 1 -51 -11"},He={body:"M-13 -23H13L31 -5V21L13 39H-13L-31 21V-5Z",bell:"M-14 0V-4L-7 -12H7L14 -4V0Z",waves:"M-41 21L-45 14V2L-41 -5M-50 27L-55 17V-1L-50 -11"},je=s=>[s,v`<g transform="scale(-1 1)">${s}</g>`];function ae(s){let{body:t,bell:e,waves:i}=s?He:Ne;return v`<g class=${s?"clock":"clock round"} transform="translate(100 97) scale(1.15)">
    ${je(v`<path class="clock-line" d="M-19 32L-28 42" />
      <path class="clock-bell" d=${e} transform="translate(-23 -23) rotate(-42)" />
      <path class="clock-wave" d=${i} />`)}
    <path class="clock-line" d="M0 -23V-33M-6 -34H6" />
    <path class="clock-line clock-body" d=${t} />
    <path class="clock-hand" d="M0 -11V9L11 16" />
  </g>`}async function oe(s,t,e){try{return(await s.callWS({type:"history/history_during_period",start_time:new Date(e-2).toISOString(),end_time:new Date(e-1).toISOString(),entity_ids:[t],minimal_response:!0,no_attributes:!0}))[t]?.[0]?.s}catch{return}}var le=s=>`cyber-timer-card.${s}`;function Be(s){let{seconds:t,title:e,quietAt:i,clearedAt:n}=s??{};return{...t>0&&Number.isFinite(t)?{seconds:t}:{},...typeof e=="string"?{title:e}:{},...i>0?{quietAt:i}:{},...n>0?{clearedAt:n}:{}}}async function ce(s,t,e){let i=le(t),n=({value:r})=>e(Be(r));try{return await s.connection.subscribeMessage(n,{type:"frontend/subscribe_user_data",key:i})}catch{return await s.callWS({type:"frontend/get_user_data",key:i}).then(n,()=>e({})),()=>{}}}function he(s,t,e){return s.callWS({type:"frontend/set_user_data",key:le(t),value:e})}var _={"home-assistant":{label:"Home Assistant",wedgeRadius:78,rimWidth:0},"subtle-cyberpunk":{label:"Subtle Cyberpunk",wedgeRadius:70,rimWidth:5,cut:!0},"vibrant-cyberpunk":{label:"Vibrant Cyberpunk",wedgeRadius:69,rimWidth:6,cut:!0}},kt="home-assistant",ct={running:"theme_running",notice:"theme_almost_done",paused:"theme_paused",done:"theme_finished"},de=(s,t)=>t==="ready"?s.theme:s[ct[t]]||s.theme_running||s.theme,z=(s,t)=>[s,_[s].cut?"cut":"",t.themes?.darkMode?"dark":"light"].join(" "),ht=S`
  /* A timer can sit in a card with another theme. Whatever only some themes set is cleared
     first, so that nothing leaks in from the card. */
  .home-assistant,
  .subtle-cyberpunk,
  .vibrant-cyberpunk {
    --button-radius: initial;
    --control-edge: initial;
    --field-radius: initial;
    --line: initial;
    --primary-edge: initial;
    --primary-text: initial;
    --rim: initial;
    --font: initial;
    --cut-size: initial;
    --button-cut: initial;
  }

  .home-assistant {
    --divider: var(--edge);
    --tile: var(--ha-card-background, var(--card-background-color, #fff));
    --edge: var(--divider-color, #e0e0e0);
    --text: var(--primary-text-color, #212121);
    --muted: var(--secondary-text-color, #727272);
    --run: var(--primary-color, #03a9f4);
    --notice: var(--warning-color, #ffa600);
    --alarm: var(--primary-color, #03a9f4);
    --clock-body: var(--tile);
    --clock-line: var(--alarm);
    --clock-bell: var(--alarm);
    --clock-hand: var(--text);
    --clock-wave: var(--alarm);
    --face: color-mix(in srgb, var(--text) 10%, var(--tile));
    --wedge: var(--accent);
    --hand: var(--text);
    --primary-fill: color-mix(in srgb, var(--run) 22%, var(--tile));
    --value-size: 34px;
    --button-radius: 22px;
    --field-radius: 8px;
  }

  .subtle-cyberpunk {
    --tile: #1c1c1c;
    --edge: #333333;
    --text: #e1e1e1;
    --muted: #9b9b9b;
    --run: #00d9ff;
    --notice: #ffa600;
    --alarm: var(--notice);
    --clock-body: var(--tile); /* a neutral clock: only what rings carries the accent */
    --clock-line: var(--text);
    --clock-bell: var(--alarm);
    --clock-hand: var(--text);
    --clock-wave: var(--alarm);
    --face: #262626;
    --wedge: #5c5c5c; /* neutral: only the thin rim and the hand carry the accent */
    --hand: var(--accent);
    --primary-fill: var(--tile);
    --control-edge: var(--edge);
    --divider: var(--edge);
    --value-size: 34px;
  }
  .subtle-cyberpunk.light {
    --tile: #ffffff;
    --edge: #e0e0e0;
    --text: #212121;
    --muted: #727272;
    --run: #0096b0; /* accents darkened to 3:1 on the dial face */
    --notice: #d56a00;
    --face: #f0f0f0;
    --wedge: #c4c4c4;
  }

  /* Always dark. Bright, but steady: no glow, no flashing. */
  .vibrant-cyberpunk {
    --tile: #160a2b;
    --edge: #ff2bd6;
    --text: #ffffff;
    --muted: #c9b8ee;
    --run: #00e5ff;
    --notice: #ffe600;
    --alarm: #ff2bd6;
    --clock-body: #00e5ff;
    --clock-line: #ff2bd6;
    --clock-bell: #ffe600;
    --clock-hand: #160a2b;
    --clock-wave: #39ff14;
    --face: #2b1650;
    --wedge: var(--accent);
    --hand: #ffffff;
    --rim: #ff2bd6;
    --primary-fill: #ff2bd6;
    --primary-text: #160a2b;
    --primary-edge: #ff2bd6;
    --divider: #4a2a80;
    --control-edge: #8f66d9; /* quieter than the frame, so Start stands out */
    --line: 2px;
    --value-size: 40px;
  }

  .cut {
    --font: 'Chakra Petch', 'Segoe UI', sans-serif;
    --cut-size: 14px;
    --button-cut: 8px;
  }

  /* One accent at a time. Red is never used: running out of time is not an emergency. */
  .ready,
  .running { --accent: var(--run); }
  .notice { --accent: var(--notice); }
  .done { --accent: var(--alarm); }
  .paused { --accent: var(--muted); }
`,dt=S`
  .cut.tile,
  .cut .field,
  .cut button:not(.plain) {
    --c: var(--cut-size);
    --w: var(--line, 1px);
    position: relative;
    box-sizing: border-box;
    border: var(--w) solid var(--edge);
    border-radius: 0;
    box-shadow: none;
    clip-path: polygon(0 0, calc(100% - var(--c)) 0, 100% var(--c), 100% 100%, var(--c) 100%, 0 calc(100% - var(--c)));
  }
  .cut .field,
  .cut button:not(.plain) { --c: var(--button-cut); }
  .cut .field,
  .cut button { --edge: var(--control-edge); }
  .cut.tile::after,
  .cut .field::after,
  .cut button:not(.plain)::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    --d: calc(100% - (var(--c) - 2 * var(--w)) * 0.7071 - var(--w));
    background:
      linear-gradient(45deg, transparent var(--d), var(--edge) var(--d)),
      linear-gradient(225deg, transparent var(--d), var(--edge) var(--d));
  }
`;function q(s){let t=/^(?:(\d+) days?, )?(\d+):(\d+):(\d+(?:\.\d+)?)$/.exec(s??"");return t?Number(t[1]??0)*86400+Number(t[2])*3600+Number(t[3])*60+Number(t[4]):0}function Ct(s,t){let{duration:e,remaining:i,finishes_at:n}=s.attributes;return s.state==="active"&&n?Math.max(0,(Date.parse(n)-t)/1e3):s.state==="paused"&&i?q(i):q(e)}var pt=300;function pe(s,t,e){let i=s.attributes.last_transition;return(i?i==="finished":t?.state==="active"&&Ct(t,e)<1.5)?Date.parse(s.last_changed)||e:void 0}function Tt(s,t){let e=Math.ceil(s),i=Math.floor(e/3600),n=l=>String(l).padStart(2,"0");if(t==="clock"){let l=Math.floor(e%3600/60);return i?`${i}:${n(l)}:${n(e%60)}`:`${l}:${n(e%60)}`}if(e<60)return`${e} sec`;let r=Math.ceil(e/60);if(r<=120)return`${r} min`;let a=r%60;return`${Math.floor(r/60)} h${a?` ${a} min`:""}`}var B=1440,ue=s=>Math.min(B,Math.max(.1,s)),Pt=s=>String(Number((s/60).toFixed(2)));function Mt(s,t){return t!=="clock"&&s>60&&s<7200&&s%60?`${Pt(s)} min`:Tt(s,t)}function Ut(s,t){let e=s/60,i=t>0?Math.floor(e)+1:Math.ceil(e)-1;return Math.min(B,Math.max(1,i))*60}function me(s){let e=(Array.isArray(s)?s:String(s??"").split(",")).map(Number).filter(i=>i>0&&i<=B);return[...new Set(e)].sort((i,n)=>i-n)}function fe(s){let t=Math.round(s),e=i=>String(Math.floor(i)).padStart(2,"0");return`${Math.floor(t/3600)}:${e(t%3600/60)}:${e(t%60)}`}var Le=[[5,5],[10,10],[15,15],[30,30],[60,60],[300,60],[600,300],[900,300],[1800,600],[3600,900],[7200,3600]];function ge(s){if(s<=0)return[];let[t,e]=Le.find(([r])=>s/r<=12)??[s/12,s/12],i=s<=120?1:s<=7200?60:3600,n=[];for(let r=0;r<s;r+=e){let a=r%t===0,l=r/i;n.push({angle:r/s*360,major:a,label:a&&Number.isInteger(l)?String(l):""})}return n}var I={ready:"Ready",running:"Time left",notice:"Almost done",paused:"Paused",done:""},Ve={minus:v`<path d="M5 12h14" />`,plus:v`<path d="M5 12h14M12 5v14" />`,pencil:v`<path d="M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3" />`,close:v`<path d="M6 15l6-6 6 6" />`},J=s=>u`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${Ve[s]}</svg>`,Oe=window.matchMedia?.("(prefers-reduced-motion: reduce)"),K=class extends A{constructor(){super(),this._saved={}}connectedCallback(){super.connectedCallback(),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this._stopTicking(),clearTimeout(this._alarmEnd),this._saveTimer&&this._save(),this._watch()}get _timer(){return this.hass?.states[this.entity]}_watch(){let t=this.isConnected&&this.hass?.connection?this.entity:void 0;t!==this._watching&&(this._watching=t,this._unwatch?.then(e=>e()).catch(()=>{}),this._unwatch=t&&ce(this.hass,t,e=>{this._watching===t&&(this._loaded=!0,this._saveTimer||(this._saved=e))}))}_set(t){this._saved={...this._saved,...t},clearTimeout(this._saveTimer),this._saveTimer=setTimeout(()=>this._save(),400)}_save(){clearTimeout(this._saveTimer),this._saveTimer=void 0,he(this.hass,this.entity,this._saved).catch(t=>{console.warn("Cyber Timer Card could not save the time and title:",t)})}_toggle(t){this.dispatchEvent(new CustomEvent("setup-toggle",{detail:t}))}willUpdate(){this._now=Date.now(),this._hadFocus=!!this.shadowRoot?.activeElement,this._watch();let t=this._timer;if(t?.state!=="idle"&&(this._editingTitle=!1),!t||t===this._previous)return;let e=this._previous;if(this._previous=t,e?.state==="idle"&&t.state==="idle"&&e.last_changed===t.last_changed)return;let i=t.state==="idle"?pe(t,e,this._now):void 0;i&&e?.state!=="active"?this._confirmFinish(t,i):this._finishedAt=i}async _confirmFinish(t,e){if(this._now-e>=pt*1e3)return;let i=await oe(this.hass,this.entity,e);!(i?i==="active"||i==="paused":!t.attributes.restore)||this._previous!==t||(this._finishedAt=e,this.requestUpdate())}updated(){this._hadFocus&&!this.shadowRoot.activeElement&&this.renderRoot.querySelector(".expand, header button, .open, .primary")?.focus({preventScroll:!0}),this.open&&this._timer&&this._timer.state!=="idle"&&this._toggle(!1),this._theme!==this._shownTheme&&(this._shownTheme=this._theme,this.dispatchEvent(new CustomEvent("theme-change",{detail:this._theme}))),this._timer?.state==="active"&&this.isConnected?this._startTicking():this._stopTicking(),clearTimeout(this._alarmEnd),this._justFinished&&this.isConnected&&(this._alarmEnd=setTimeout(()=>this.requestUpdate(),this._finishedAt+pt*1e3-Date.now()))}_startTicking(){this._interval||(this._interval=setInterval(()=>this._now=Date.now(),Oe?.matches?1e3:250))}_stopTicking(){clearInterval(this._interval),this._interval=void 0}_phase(t,e){return t.state==="paused"?"paused":t.state==="active"?e<=0?"done":e*100<=this.config.notice_percent?"notice":"running":this._justFinished?"done":"ready"}get _justFinished(){let t=this._finishedAt;return!!(t&&this._loaded)&&this._saved.clearedAt!==t&&this._now-t<pt*1e3}_touched(){this._justFinished&&this._saved.quietAt!==this._finishedAt&&this._set({quietAt:this._finishedAt})}get _chosen(){return this._saved.seconds??q(this._timer.attributes.duration)}_call(t){if(t==="cancel"&&this._timer.state==="idle"){this._set({clearedAt:this._finishedAt});return}let e={entity_id:this.entity};t==="start"&&this._timer.state==="idle"&&(e.duration=fe(this._chosen)),this.hass.callService("timer",t,e)}get _title(){return this._saved.title??(this.config.show_names?this._timer.attributes.friendly_name:"")??""}render(){if(!this.config||!this.hass)return d;let{time_format:t,done_text:e,display_only:i}=this.config,n=this._timer;if(!n||n.state==="unavailable")return u`<div class="row ${z(this.frame,this.hass)} ready">
        <p class="missing">${n?"Timer unavailable":"Timer not found"}: ${this.entity}</p>
      </div>`;let r=n.state==="idle",a=r?this._chosen:q(n.attributes.duration),l=r?a:Ct(n,this._now),o=a?Math.min(1,l/a):0,c=this._phase(n,o),f=de(this.config,c),h=_[f],m=`row ${z(f,this.hass)} ${f===this.frame?"":"tile"}`;this._theme=f;let p=c==="ready"?Mt:Tt,g=c==="done"?e:t==="none"?"":p(l,t),y=c==="done"?e:`${I[c]}, ${p(l,"minutes")}`,D=c==="ready"&&!i,{compact:R}=this,_t=this.several&&c==="ready"&&!this.open,ut=this._dial(h,a,c==="done"?0:o,c,y,_t||R),It=this._title||n.attributes.friendly_name||this.entity,ve=c==="done"&&(!this._finishedAt||this._saved.quietAt!==this._finishedAt);return u`<div class="${m} ${c} ${ve?"ringing":""} ${R?"compact":""}" role="group" aria-label=${It} @click=${this._touched}>
      <i class="dash top"></i><i class="dash bottom"></i>
      ${R?this._compact(ut,this._digits(c==="ready"?p(l,t):g,t,c),c,y):_t?this._waiting(ut,Mt(a,t),i):u`<div class="layout">
            ${ut}
            <div class="side">
              ${this._header(D)}
              ${D?this._timeSetter(a):u`<div class="readout">
                    <span class="label">${I[c]}</span>
                    <span class="value">${this._digits(g,t,c)}</span>
                  </div>`}
              ${i?d:this._controls(n.state,c)}
            </div>
          </div>`}
      <p class="sr" aria-live="polite">${this.several?`${It}: `:""}${c==="done"?e:I[c]}</p>
    </div>`}_icon(){let{icon:t}=this._timer.attributes;return t?u`<ha-icon .icon=${t}></ha-icon>`:d}_compact(t,e,i,n){let r=this._title,a=I[i]?u`<span class="label">${I[i]}</span>`:d;return u`<button class="plain expand" aria-label="${r?`${r}, `:""}${n}, show more">
      ${t}
      <span class="readout">
        ${r?u`<span class="name">${this._icon()}${r}</span>`:a}
        <span class="line">
          ${e?u`<span class="value">${e}</span>`:d}
          ${r?a:d}
        </span>
      </span>
    </button>`}_waiting(t,e,i){let n=this._title,r=u`
      ${n?u`<span class="name">${this._icon()}${n}</span>`:u`<span class="label">${I.ready}</span>`}
      <span class="value">${e}${i?d:J("pencil")}</span>`;return u`<div class="layout short">
      ${t}
      ${i?u`<div class="readout">${r}</div>`:u`<button
              class="plain open readout" aria-expanded="false" aria-label="${n?`${n}, `:""}${e}, change time"
              @click=${()=>this._toggle(!0)}
            >${r}</button>
            <button class="primary" @click=${()=>this._call("start")}>Start</button>`}
    </div>`}_header(t){let e=this._title;return t&&this._editingTitle?u`<div class="field title-field">
        <input
          type="text" maxlength="40" placeholder="Title (optional)" aria-label="Title" .value=${e}
          @keydown=${this._titleKey} @blur=${this._titleDone}
        />
      </div>`:!e&&!t?d:u`<header>
      ${e?this._icon():d}
      ${e?u`<h2>${e}</h2>`:u`<span class="label">${I.ready}</span>`}
      ${t&&!this.config.lock_title?u`<button class="plain" aria-label=${e?"Change title":"Add a title"} @click=${this._editTitle}>
            ${J("pencil")}
          </button>`:d}
      ${t&&this.several?u`<button class="plain" aria-label="Close" aria-expanded="true" @click=${()=>this._toggle(!1)}>
            ${J("close")}
          </button>`:d}
    </header>`}async _editTitle(){this._editingTitle=!0,await this.updateComplete;let t=this.renderRoot.querySelector(".title-field input");t?.focus(),t?.select()}_titleKey(t){t.key==="Escape"&&(this._editingTitle=!1),t.key==="Enter"&&(t.preventDefault(),this._titleDone(t))}_titleDone(t){this._editingTitle&&(this._editingTitle=!1,this._set({title:t.target.value.trim()}))}_timeSetter(t){let e=me(this.config.presets),i=Pt(t),n=r=>this._set({seconds:r});return u`<div class="stepper">
        <button aria-label="One minute less" ?disabled=${t<=60} @click=${()=>n(Ut(t,-1))}>
          ${J("minus")}
        </button>
        <label class=${i.length>3?"field long":"field"}>
          <input
            type="number" inputmode="decimal" step="any" min="0.1" max=${B} aria-label="Minutes"
            .value=${re(i)}
            @focus=${r=>r.target.select()}
            @keydown=${r=>r.key==="Enter"&&r.target.blur()}
            @change=${this._typedMinutes}
          />
          min
        </label>
        <button aria-label="One minute more" ?disabled=${t>=B*60} @click=${()=>n(Ut(t,1))}>
          ${J("plus")}
        </button>
      </div>
      ${e.length?u`<div class="presets" role="group" aria-label="Quick times">
            ${e.map(r=>u`<button
              aria-label="${r} minutes" aria-pressed=${String(r*60===t)}
              @click=${()=>n(r*60)}
            >${r}</button>`)}
          </div>`:d}`}_typedMinutes({target:t}){let e=t.valueAsNumber;e>0&&this._set({seconds:Math.round(ue(e)*60)}),this.requestUpdate()}_digits(t,e,i){return e!=="clock"||i==="done"?t:[...t].map(n=>u`<span class=${n===":"?"colon":"digit"}>${n}</span>`)}_dial(t,e,i,n,r,a){let l=`${(i*100).toFixed(3)} 100`,{wedgeRadius:o,rimWidth:c}=t,f=78-c/2;return u`<svg class="dial" viewBox=${a?"20 20 160 160":"0 0 200 200"} role="img" aria-label=${r}>
      <circle class="face" cx="100" cy="100" r=${o} />
      <circle
        class="wedge" cx="100" cy="100" r=${o/2} stroke-width=${o}
        pathLength="100" stroke-dasharray=${l} transform="rotate(-90 100 100)"
      />
      ${c?v`<circle class="rim-track" cx="100" cy="100" r=${f} stroke-width=${c} />
            <circle class="rim" cx="100" cy="100" r=${f} stroke-width=${c}
              pathLength="100" stroke-dasharray=${l} transform="rotate(-90 100 100)" />`:d}
      ${ge(e).map(({angle:h,major:m,label:p})=>{let g=h*Math.PI/180;return v`<line class=${m?"mark major":"mark"} x1="100" y1="21" x2="100" y2=${m?30:27.5}
            transform="rotate(${h} 100 100)" />
          ${a?d:v`<text x=${100+89*Math.sin(g)} y=${100-89*Math.cos(g)}>${p}</text>`}`})}
      ${i>0&&i<1?v`<line class="hand" x1="100" y1="100" x2="100" y2=${100-o}
            style="transform: rotate(${i*360}deg)" />`:d}
      ${n==="done"?ae(t.cut):d}
    </svg>`}_controls(t,e){let i=t==="active"?["Pause","pause"]:[t==="paused"?"Resume":"Start","start"];return u`<div class="controls">
      <button class="primary" @click=${()=>this._call(i[1])}>${i[0]}</button>
      ${e==="ready"?d:u`<button @click=${()=>this._call("cancel")}>Reset</button>`}
    </div>`}};F(K,"properties",{hass:{attribute:!1},config:{attribute:!1},entity:{attribute:!1},several:{attribute:!1},compact:{attribute:!1},frame:{attribute:!1},open:{attribute:!1},_now:{state:!0},_saved:{state:!0},_editingTitle:{state:!0}}),F(K,"styles",[ht,dt,S`
      :host {
        display: block;
        container-type: inline-size;
      }
      .row {
        position: relative;
        padding: 16px;
        color: var(--text);
        font-family: var(--font, inherit);
        font-weight: 500;
      }
      /* In another theme than the card around it: a tile of its own. */
      .row.tile {
        background: var(--tile);
        border: var(--line, 1px) solid var(--edge);
      }
      /* Always side by side: picture on the left, words and buttons on the right. */
      .layout {
        display: grid;
        grid-template-columns: clamp(96px, 42cqi, 230px) minmax(0, 1fr);
        gap: 14px;
        align-items: center;
      }
      .layout.short {
        grid-template-columns: 64px minmax(0, 1fr) auto;
        gap: 12px;
      }
      .side {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
        align-content: center;
        min-height: 184px; /* the tallest stage, so the card never changes height */
      }
      header {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 32px;
      }
      header .label,
      header h2 { flex: 1; }
      ha-icon {
        flex: none;
        color: var(--accent);
      }
      h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        line-height: 1.3;
        overflow-wrap: anywhere;
      }

      .dial {
        display: block;
        width: 100%;
      }
      .dial circle { fill: none; }
      .dial .face { fill: var(--face); }
      .wedge { stroke: var(--wedge); }
      .rim { stroke: var(--rim, var(--accent)); }
      .rim-track { stroke: var(--face); }
      .mark {
        stroke: var(--tile);
        stroke-width: 0.8;
      }
      .mark.major { stroke-width: 1.8; }
      .hand {
        stroke: var(--hand);
        stroke-width: 2;
        transform-origin: 100px 100px;
      }
      .clock {
        fill: none;
        stroke-width: 6;
      }
      .clock.round {
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .clock-line { stroke: var(--clock-line); }
      .clock-body { fill: var(--clock-body); }
      .clock-bell { fill: var(--clock-bell); }
      .clock-hand { stroke: var(--clock-hand); }
      .clock-wave {
        stroke: var(--clock-wave);
        stroke-width: 5;
      }
      .dial text {
        fill: var(--muted);
        font-size: 15px; /* in dial units, about 11px on a phone */
        text-anchor: middle;
        dominant-baseline: central;
      }
      .ready .wedge,
      .ready .rim { opacity: 0.45; }

      .readout { display: grid; }
      .label {
        min-height: 20px;
        font-size: 14px;
        line-height: 20px;
        color: var(--muted);
      }
      .value {
        min-height: 1.2em;
        font-size: min(var(--value-size), 11cqi);
        font-weight: 700;
        line-height: 1.2;
      }
      .digit,
      .colon {
        display: inline-block;
        width: 0.66em;
        text-align: center;
      }
      .colon { width: 0.3em; }

      .stepper,
      .presets,
      .controls {
        display: flex;
        gap: 6px;
      }
      .presets { flex-wrap: wrap; }
      button {
        flex: 1;
        min-height: 44px;
        padding: 0 6px;
        font: inherit;
        font-size: 16px;
        color: var(--text);
        background: var(--tile);
        border: 1px solid var(--edge);
        border-radius: var(--button-radius);
        cursor: pointer;
      }
      .stepper button { flex: 0 0 44px; }
      .presets button {
        min-width: 32px;
        min-height: 40px;
        font-size: 15px;
      }
      .cut .presets [aria-pressed='true'],
      .presets [aria-pressed='true'] {
        --edge: var(--accent);
        border-color: var(--accent);
        font-weight: 700;
      }
      .plain {
        flex: none;
        width: 32px;
        min-height: 32px;
        padding: 0;
        color: var(--muted);
        background: none;
        border: 0;
      }
      .open {
        justify-items: start;
        width: auto;
        min-height: 60px;
        text-align: start;
        color: var(--text);
      }
      .short .value {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 24px;
      }
      .short .icon {
        flex: none;
        margin: 0;
        color: var(--muted);
      }
      .short .primary { padding: 0 20px; }
      .row.compact { padding: 0; } /* the whole row is one button */
      .expand {
        display: grid;
        grid-template-columns: 56px minmax(0, 1fr);
        gap: 12px;
        align-items: center;
        width: 100%;
        padding: 12px 16px;
        text-align: start;
        color: var(--text);
      }
      .expand .value {
        min-height: 0;
        font-size: 26px;
      }
      .line {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 8px;
      }
      .name {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 700;
        line-height: 20px;
        overflow-wrap: anywhere;
        --mdc-icon-size: 18px;
      }
      .plain:focus-visible { outline-offset: -2px; }
      .icon {
        display: block;
        width: 20px;
        margin: auto;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
      }

      .field {
        display: flex;
        flex: 1;
        align-items: baseline;
        justify-content: center;
        gap: 4px;
        box-sizing: border-box;
        min-width: 0;
        height: 44px;
        padding: 0 4px;
        font-size: 14px;
        line-height: 40px;
        color: var(--muted);
        border: 1px solid var(--edge);
        border-radius: var(--field-radius);
      }
      .field:focus-within {
        outline: 2px solid var(--text);
        outline-offset: -5px;
      }
      input {
        width: 2.4em;
        min-width: 0;
        padding: 0;
        font: inherit;
        font-size: 20px;
        font-weight: 700;
        text-align: center;
        color: var(--text);
        background: none;
        border: 0;
        outline: none;
        appearance: textfield;
      }
      input::-webkit-inner-spin-button { appearance: none; }
      @supports (field-sizing: content) {
        .stepper input { width: auto; field-sizing: content; }
      }
      .title-field { height: 32px; line-height: 28px; padding: 0 10px; }
      .title-field input {
        width: 100%;
        font-size: 16px;
        text-align: start;
      }
      .title-field input::placeholder { color: var(--muted); font-weight: 500; opacity: 1; }
      .primary {
        font-weight: 700;
        color: var(--primary-text, var(--text));
        background: var(--primary-fill);
      }
      .cut .primary { --edge: var(--primary-edge, var(--accent)); }
      .home-assistant .primary { border-color: transparent; }
      button:disabled {
        opacity: 0.45;
        cursor: default;
      }
      /* Inside the edge, because clip-path would cut off an outer ring. */
      button:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: -6px;
      }

      /* Slanted bars along the top and bottom: moving once a timer has finished, until it is
         tapped. The vibrant theme also has still ones for "Almost done". */
      .dash {
        --slant: 22.627px; /* one stripe and gap, 16px, measured along the bar */
        display: none;
        position: absolute;
        left: 0;
        right: 0;
        height: 6px;
        overflow: hidden;
        pointer-events: none;
      }
      .dash.top { top: 0; }
      .dash.bottom { bottom: 0; }
      .dash::before {
        content: '';
        position: absolute;
        inset: 0 0 0 calc(-1 * var(--slant));
        background: repeating-linear-gradient(-45deg, var(--accent) 0 8px, transparent 8px 16px);
      }
      .vibrant-cyberpunk.notice .dash,
      .ringing .dash { display: block; }
      .ringing { cursor: pointer; }
      .ringing .dash { height: 8px; }

      .missing {
        margin: 0;
        color: var(--muted);
      }
      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: 0;
        overflow: hidden;
        clip-path: inset(50%);
      }

      @keyframes slide {
        to { transform: translateX(var(--slant)); }
      }
      @media (prefers-reduced-motion: no-preference) {
        .wedge,
        .rim {
          transition: stroke-dasharray 0.25s linear, stroke 0.6s ease;
        }
        .hand { transition: transform 0.25s linear; }
        .ringing .dash::before { animation: slide 1.2s linear infinite; }
      }

      /* Phones: make room so a time such as 120 is never cut off. */
      @container (max-width: 439px) {
        .stepper button { flex-basis: 40px; }
        .stepper .field { gap: 2px; padding: 0; font-size: 12px; }
        .stepper input { font-size: 18px; }
        .stepper .long input { font-size: 15px; }
      }
      @container (max-width: 345px) {
        .layout {
          grid-template-columns: 34cqi minmax(0, 1fr);
          gap: 10px;
        }
        .layout.short {
          grid-template-columns: 52px minmax(0, 1fr) auto;
          gap: 10px;
        }
        .short .value { gap: 6px; font-size: 20px; }
        .short .icon { width: 16px; }
        .short .primary { padding: 0 12px; }
        .stepper button { flex-basis: 34px; }
        .presets button { min-width: 28px; padding: 0; }
        .controls button { font-size: 15px; padding: 0 2px; }
      }
      @container (min-width: 440px) {
        .layout { gap: 24px; }
        .stepper,
        .presets,
        .controls { gap: 8px; }
        .dial text { font-size: 12px; }
      }
    `]);customElements.get("cyber-timer-row")||customElements.define("cyber-timer-row",K);var be={theme:kt,presets:[5,10,15,30],time_format:"minutes",notice_percent:20,done_text:"All done",compact:!1,show_names:!1,lock_title:!1,display_only:!1},Ye=10,We=60,Qe=500,G=class extends A{constructor(){super(),this._themes={}}static getStubConfig(t){let e=Object.keys(t?.states??{}).find(o=>o.startsWith("timer.")),{theme:i,presets:n,time_format:r,notice_percent:a,done_text:l}=be;return{entities:e?[e]:[],theme:i,presets:n.map(String),time_format:r,notice_percent:a,done_text:l}}static getConfigForm(){let t={entities:"Timers",theme:"Theme",theme_running:"While running",theme_almost_done:"Almost done",theme_paused:"Paused",theme_finished:"Finished",presets:"Quick times (minutes)",compact:"Shrink when not in use (tap the card to open it)",show_names:"Use timer names as titles",lock_title:"Lock titles (hides the title pencil on the card)",time_format:"Time shown",notice_percent:'Show "Almost done" for the last (0 turns it off)',done_text:"Text when finished",display_only:"Display only (hides all buttons)",version:`Version ${St}`},e=n=>({select:{mode:"dropdown",options:n}}),i=e(Object.entries(_).map(([n,{label:r}])=>({value:n,label:r})));return{schema:[{name:"entities",required:!0,selector:{entity:{domain:"timer",multiple:!0,reorder:!0}}},{name:"theme",selector:i},{name:"status_themes",type:"expandable",flatten:!0,title:"Change theme with the timer status",schema:Object.values(ct).map(n=>({name:n,selector:i}))},{name:"presets",selector:{select:{multiple:!0,custom_value:!0,options:["1","2","5","10","15","20","30","45","60"]}}},{name:"compact",selector:{boolean:{}}},{name:"show_names",selector:{boolean:{}}},{name:"lock_title",selector:{boolean:{}}},{name:"time_format",selector:e([{value:"minutes",label:"Minutes (8 min)"},{value:"clock",label:"Clock (7:42)"},{value:"none",label:"Picture only"}])},{name:"notice_percent",selector:{number:{min:0,max:50,step:5,mode:"box",unit_of_measurement:"%"}}},{name:"done_text",selector:{text:{}}},{name:"display_only",selector:{boolean:{}}},{name:"version",type:"constant"}],computeLabel:({name:n})=>t[n],computeHelper:({name:n})=>n==="theme_running"?"Empty: same as the theme above, which is used when ready":n.startsWith("theme_")?"Empty: same as while running":void 0}}setConfig(t){let e=[t?.entities?.length?t.entities:t?.entity].flat().map(i=>i?.entity??i);if(!e.every(i=>typeof i=="string"&&i.startsWith("timer.")))throw new Error('Choose at least one timer (entities that start with "timer.")');for(let i of[t.theme,...Object.values(ct).map(n=>t[n])])if(i&&!_[i])throw new Error(`Unknown theme "${i}". Use one of: ${Object.keys(_).join(", ")}`);this._config={...be,...t,theme:t.theme||kt},this._timers=[...new Set(e)]}getCardSize(){let t=this._timers?.length??1;return t===1&&!this._config?.compact?4:2*t}getGridOptions(){return{columns:12,min_columns:9,rows:"auto"}}connectedCallback(){super.connectedCallback(),ne(this.ownerDocument)}disconnectedCallback(){super.disconnectedCallback(),this._shrink()}_tapped(){this._config.compact&&(this._inUse||this._watchOutside(!0),clearTimeout(this._leaveTimer),this._inUse=!0,this._stayOpen())}get _typingIn(){let t=this.shadowRoot.activeElement?.shadowRoot?.activeElement;return t?.localName==="input"?t:void 0}_stayOpen(){this._inUse&&(clearTimeout(this._shrinkTimer),this._shrinkTimer=setTimeout(()=>this._shrink(),(this._typingIn?We:Ye)*1e3))}_shrink(){clearTimeout(this._shrinkTimer),clearTimeout(this._leaveTimer),this._watchOutside(!1),this._inUse=!1,this._open=void 0,this._typingIn?.blur()}_watchOutside(t){this._outside??=e=>{let i=!e.composedPath().includes(this);e.type==="pointerdown"?this._pressedOutside=i:i&&this._pressedOutside&&(clearTimeout(this._leaveTimer),this._leaveTimer=setTimeout(()=>this._shrink(),Qe))};for(let e of["pointerdown","pointerup"])window[t?"addEventListener":"removeEventListener"](e,this._outside,!0)}get _frame(){let[t,...e]=this._timers.map(i=>this._themes[i]??this._config.theme);return e.every(i=>i===t)?t:this._config.theme}render(){if(!this._config||!this.hass)return d;let t=this._timers.length>1,e=this._config.compact&&!this._inUse,i=this._frame;return u`<ha-card
      class="tile ${z(i,this.hass)}"
      @click=${this._tapped} @keydown=${this._stayOpen} @input=${this._stayOpen}
      @focusin=${this._stayOpen} @focusout=${this._stayOpen}
    >
      ${se(this._timers,n=>n,n=>u`<cyber-timer-row
        .hass=${this.hass} .config=${this._config} .entity=${n}
        .several=${t} .compact=${e} .open=${this._open===n} .frame=${i}
        @setup-toggle=${({detail:r})=>this._open=r?n:void 0}
        @theme-change=${({detail:r})=>this._themes={...this._themes,[n]:r}}
      ></cyber-timer-row>`)}
    </ha-card>`}};F(G,"properties",{hass:{attribute:!1},_config:{state:!0},_open:{state:!0},_inUse:{state:!0},_themes:{state:!0}}),F(G,"styles",[ht,dt,S`
      :host { display: block; }
      ha-card {
        display: block;
        position: relative;
        padding: 0;
        background: var(--tile);
      }
      .home-assistant { overflow: hidden; } /* keeps the bars inside the rounded corners */
      cyber-timer-row + cyber-timer-row { border-top: 1px solid var(--divider); }
    `]);customElements.get("cyber-timer-card")||(customElements.define("cyber-timer-card",G),console.info(`Cyber Timer Card ${St}`),(window.customCards??=[]).push({type:"cyber-timer-card",name:"Cyber Timer Card",description:"Calm visual countdowns for one or more timer helpers, with plain and cyberpunk themes.",preview:!0}));
