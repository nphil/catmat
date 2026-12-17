var o1="0.1.1";var Y3=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;function G1(L,C){return`${L}-lu-${C}`}function X2(L){if(typeof L!="string"||!Y3.test(L))throw new Error(`lucent-ha: prefix "${String(L)}" must be lowercase letters, digits and dashes, starting with a letter (for example "kestrel").`);if(L==="ha"||L.startsWith("ha-"))throw new Error(`lucent-ha: prefix "${L}" would put tags in Home Assistant's own ha-* namespace. Use your app's name.`);if(L==="lu")throw new Error(`lucent-ha: prefix "lu" is confusing next to the bare lu-* tags that iLedClock owns. Use your app's name.`)}function Y2(L,C){let H=`-lu-${C}`;return L.endsWith(H)?L.slice(0,-H.length):""}function J3(L){let C=[],H=new Set,V=M=>{if(!H.has(M)){H.add(M);for(let e of M.luDeps)V(e);C.push(M)}};for(let M of L)V(M);return C}function s2(L,C){X2(L);let H={};for(let V of J3(C)){let M=V.luName;if(!M)throw new Error("lucent-ha: an element class has no luName.");let e=G1(L,M);H[M]=e;let r=customElements.get(e);if(r){let i=r.luVersion;i!==void 0&&i!==o1&&console.warn(`lucent-ha: <${e}> is already defined by lucent-ha ${i}; this bundle has ${o1}. Two versions of one prefix share elements: give each app its own prefix.`);continue}let t=class extends V{};t.luRegisteredPrefix=L,customElements.define(e,t)}return{prefix:L,version:o1,tags:H,tag(V){let M=H[V];if(!M)throw new Error(`lucent-ha: no "${V}" element was registered for prefix "${L}".`);return M}}}var Q1=globalThis,z1=Q1.ShadowRoot&&(Q1.ShadyCSS===void 0||Q1.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,v2=Symbol(),J2=new WeakMap,f1=class{constructor(C,H,V){if(this._$cssResult$=!0,V!==v2)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=C,this.t=H}get styleSheet(){let C=this.o,H=this.t;if(z1&&C===void 0){let V=H!==void 0&&H.length===1;V&&(C=J2.get(H)),C===void 0&&((this.o=C=new CSSStyleSheet).replaceSync(this.cssText),V&&J2.set(H,C))}return C}toString(){return this.cssText}},C1=L=>new f1(typeof L=="string"?L:L+"",void 0,v2),l=(L,...C)=>{let H=L.length===1?L[0]:C.reduce((V,M,e)=>V+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(M)+L[e+1],L[0]);return new f1(H,L,v2)},C5=(L,C)=>{if(z1)L.adoptedStyleSheets=C.map(H=>H instanceof CSSStyleSheet?H:H.styleSheet);else for(let H of C){let V=document.createElement("style"),M=Q1.litNonce;M!==void 0&&V.setAttribute("nonce",M),V.textContent=H.cssText,L.appendChild(V)}},x2=z1?L=>L:L=>L instanceof CSSStyleSheet?(C=>{let H="";for(let V of C.cssRules)H+=V.cssText;return C1(H)})(L):L;var{is:C0,defineProperty:H0,getOwnPropertyDescriptor:V0,getOwnPropertyNames:L0,getOwnPropertySymbols:M0,getPrototypeOf:e0}=Object,K1=globalThis,H5=K1.trustedTypes,r0=H5?H5.emptyScript:"",t0=K1.reactiveElementPolyfillSupport,g1=(L,C)=>L,u2={toAttribute(L,C){switch(C){case Boolean:L=L?r0:null;break;case Object:case Array:L=L==null?L:JSON.stringify(L)}return L},fromAttribute(L,C){let H=L;switch(C){case Boolean:H=L!==null;break;case Number:H=L===null?null:Number(L);break;case Object:case Array:try{H=JSON.parse(L)}catch{H=null}}return H}},L5=(L,C)=>!C0(L,C),V5={attribute:!0,type:String,converter:u2,reflect:!1,useDefault:!1,hasChanged:L5};Symbol.metadata??=Symbol("metadata"),K1.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(C){this._$Ei(),(this.l??=[]).push(C)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(C,H=V5){if(H.state&&(H.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(C)&&((H=Object.create(H)).wrapped=!0),this.elementProperties.set(C,H),!H.noAccessor){let V=Symbol(),M=this.getPropertyDescriptor(C,V,H);M!==void 0&&H0(this.prototype,C,M)}}static getPropertyDescriptor(C,H,V){let{get:M,set:e}=V0(this.prototype,C)??{get(){return this[H]},set(r){this[H]=r}};return{get:M,set(r){let t=M?.call(this);e?.call(this,r),this.requestUpdate(C,t,V)},configurable:!0,enumerable:!0}}static getPropertyOptions(C){return this.elementProperties.get(C)??V5}static _$Ei(){if(this.hasOwnProperty(g1("elementProperties")))return;let C=e0(this);C.finalize(),C.l!==void 0&&(this.l=[...C.l]),this.elementProperties=new Map(C.elementProperties)}static finalize(){if(this.hasOwnProperty(g1("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(g1("properties"))){let H=this.properties,V=[...L0(H),...M0(H)];for(let M of V)this.createProperty(M,H[M])}let C=this[Symbol.metadata];if(C!==null){let H=litPropertyMetadata.get(C);if(H!==void 0)for(let[V,M]of H)this.elementProperties.set(V,M)}this._$Eh=new Map;for(let[H,V]of this.elementProperties){let M=this._$Eu(H,V);M!==void 0&&this._$Eh.set(M,H)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(C){let H=[];if(Array.isArray(C)){let V=new Set(C.flat(1/0).reverse());for(let M of V)H.unshift(x2(M))}else C!==void 0&&H.push(x2(C));return H}static _$Eu(C,H){let V=H.attribute;return V===!1?void 0:typeof V=="string"?V:typeof C=="string"?C.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(C=>this.enableUpdating=C),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(C=>C(this))}addController(C){(this._$EO??=new Set).add(C),this.renderRoot!==void 0&&this.isConnected&&C.hostConnected?.()}removeController(C){this._$EO?.delete(C)}_$E_(){let C=new Map,H=this.constructor.elementProperties;for(let V of H.keys())this.hasOwnProperty(V)&&(C.set(V,this[V]),delete this[V]);C.size>0&&(this._$Ep=C)}createRenderRoot(){let C=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return C5(C,this.constructor.elementStyles),C}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(C=>C.hostConnected?.())}enableUpdating(C){}disconnectedCallback(){this._$EO?.forEach(C=>C.hostDisconnected?.())}attributeChangedCallback(C,H,V){this._$AK(C,V)}_$ET(C,H){let V=this.constructor.elementProperties.get(C),M=this.constructor._$Eu(C,V);if(M!==void 0&&V.reflect===!0){let e=(V.converter?.toAttribute!==void 0?V.converter:u2).toAttribute(H,V.type);this._$Em=C,e==null?this.removeAttribute(M):this.setAttribute(M,e),this._$Em=null}}_$AK(C,H){let V=this.constructor,M=V._$Eh.get(C);if(M!==void 0&&this._$Em!==M){let e=V.getPropertyOptions(M),r=typeof e.converter=="function"?{fromAttribute:e.converter}:e.converter?.fromAttribute!==void 0?e.converter:u2;this._$Em=M;let t=r.fromAttribute(H,e.type);this[M]=t??this._$Ej?.get(M)??t,this._$Em=null}}requestUpdate(C,H,V,M=!1,e){if(C!==void 0){let r=this.constructor;if(M===!1&&(e=this[C]),V??=r.getPropertyOptions(C),!((V.hasChanged??L5)(e,H)||V.useDefault&&V.reflect&&e===this._$Ej?.get(C)&&!this.hasAttribute(r._$Eu(C,V))))return;this.C(C,H,V)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(C,H,{useDefault:V,reflect:M,wrapped:e},r){V&&!(this._$Ej??=new Map).has(C)&&(this._$Ej.set(C,r??H??this[C]),e!==!0||r!==void 0)||(this._$AL.has(C)||(this.hasUpdated||V||(H=void 0),this._$AL.set(C,H)),M===!0&&this._$Em!==C&&(this._$Eq??=new Set).add(C))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(H){Promise.reject(H)}let C=this.scheduleUpdate();return C!=null&&await C,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[M,e]of this._$Ep)this[M]=e;this._$Ep=void 0}let V=this.constructor.elementProperties;if(V.size>0)for(let[M,e]of V){let{wrapped:r}=e,t=this[M];r!==!0||this._$AL.has(M)||t===void 0||this.C(M,void 0,e,t)}}let C=!1,H=this._$AL;try{C=this.shouldUpdate(H),C?(this.willUpdate(H),this._$EO?.forEach(V=>V.hostUpdate?.()),this.update(H)):this._$EM()}catch(V){throw C=!1,this._$EM(),V}C&&this._$AE(H)}willUpdate(C){}_$AE(C){this._$EO?.forEach(H=>H.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(C)),this.updated(C)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(C){return!0}update(C){this._$Eq&&=this._$Eq.forEach(H=>this._$ET(H,this[H])),this._$EM()}updated(C){}firstUpdated(C){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[g1("elementProperties")]=new Map,$[g1("finalized")]=new Map,t0?.({ReactiveElement:$}),(K1.reactiveElementVersions??=[]).push("2.1.2");var Z2=globalThis,M5=L=>L,q1=Z2.trustedTypes,e5=q1?q1.createPolicy("lit-html",{createHTML:L=>L}):void 0,S2="$lit$",D=`lit$${Math.random().toFixed(9).slice(2)}$`,h2="?"+D,i0=`<${h2}>`,L1=document,b1=()=>L1.createComment(""),k1=L=>L===null||typeof L!="object"&&typeof L!="function",f2=Array.isArray,A5=L=>f2(L)||typeof L?.[Symbol.iterator]=="function",c2=`[ 	
\f\r]`,O1=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,r5=/-->/g,t5=/>/g,H1=RegExp(`>|${c2}(?:([^\\s"'>=/]+)(${c2}*=${c2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),i5=/'/g,a5=/"/g,d5=/^(?:script|style|textarea|title)$/i,g2=L=>(C,...H)=>({_$litType$:L,strings:C,values:H}),d=g2(1),u=g2(2),n5=g2(3),M1=Symbol.for("lit-noChange"),a=Symbol.for("lit-nothing"),o5=new WeakMap,V1=L1.createTreeWalker(L1,129);function p5(L,C){if(!f2(L)||!L.hasOwnProperty("raw"))throw Error("invalid template strings array");return e5!==void 0?e5.createHTML(C):C}var l5=(L,C)=>{let H=L.length-1,V=[],M,e=C===2?"<svg>":C===3?"<math>":"",r=O1;for(let t=0;t<H;t++){let i=L[t],o,A,n=-1,p=0;for(;p<i.length&&(r.lastIndex=p,A=r.exec(i),A!==null);)p=r.lastIndex,r===O1?A[1]==="!--"?r=r5:A[1]!==void 0?r=t5:A[2]!==void 0?(d5.test(A[2])&&(M=RegExp("</"+A[2],"g")),r=H1):A[3]!==void 0&&(r=H1):r===H1?A[0]===">"?(r=M??O1,n=-1):A[1]===void 0?n=-2:(n=r.lastIndex-A[2].length,o=A[1],r=A[3]===void 0?H1:A[3]==='"'?a5:i5):r===a5||r===i5?r=H1:r===r5||r===t5?r=O1:(r=H1,M=void 0);let s=r===H1&&L[t+1].startsWith("/>")?" ":"";e+=r===O1?i+i0:n>=0?(V.push(o),i.slice(0,n)+S2+i.slice(n)+D+s):i+D+(n===-2?t:s)}return[p5(L,e+(L[H]||"<?>")+(C===2?"</svg>":C===3?"</math>":"")),V]},y1=class L{constructor({strings:C,_$litType$:H},V){let M;this.parts=[];let e=0,r=0,t=C.length-1,i=this.parts,[o,A]=l5(C,H);if(this.el=L.createElement(o,V),V1.currentNode=this.el.content,H===2||H===3){let n=this.el.content.firstChild;n.replaceWith(...n.childNodes)}for(;(M=V1.nextNode())!==null&&i.length<t;){if(M.nodeType===1){if(M.hasAttributes())for(let n of M.getAttributeNames())if(n.endsWith(S2)){let p=A[r++],s=M.getAttribute(n).split(D),m=/([.?@])?(.*)/.exec(p);i.push({type:1,index:e,name:m[2],strings:s,ctor:m[1]==="."?X1:m[1]==="?"?Y1:m[1]==="@"?J1:r1}),M.removeAttribute(n)}else n.startsWith(D)&&(i.push({type:6,index:e}),M.removeAttribute(n));if(d5.test(M.tagName)){let n=M.textContent.split(D),p=n.length-1;if(p>0){M.textContent=q1?q1.emptyScript:"";for(let s=0;s<p;s++)M.append(n[s],b1()),V1.nextNode(),i.push({type:2,index:++e});M.append(n[p],b1())}}}else if(M.nodeType===8)if(M.data===h2)i.push({type:2,index:e});else{let n=-1;for(;(n=M.data.indexOf(D,n+1))!==-1;)i.push({type:7,index:e}),n+=D.length-1}e++}}static createElement(C,H){let V=L1.createElement("template");return V.innerHTML=C,V}};function e1(L,C,H=L,V){if(C===M1)return C;let M=V!==void 0?H._$Co?.[V]:H._$Cl,e=k1(C)?void 0:C._$litDirective$;return M?.constructor!==e&&(M?._$AO?.(!1),e===void 0?M=void 0:(M=new e(L),M._$AT(L,H,V)),V!==void 0?(H._$Co??=[])[V]=M:H._$Cl=M),M!==void 0&&(C=e1(L,M._$AS(L,C.values),M,V)),C}var j1=class{constructor(C,H){this._$AV=[],this._$AN=void 0,this._$AD=C,this._$AM=H}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(C){let{el:{content:H},parts:V}=this._$AD,M=(C?.creationScope??L1).importNode(H,!0);V1.currentNode=M;let e=V1.nextNode(),r=0,t=0,i=V[0];for(;i!==void 0;){if(r===i.index){let o;i.type===2?o=new A1(e,e.nextSibling,this,C):i.type===1?o=new i.ctor(e,i.name,i.strings,this,C):i.type===6&&(o=new C2(e,this,C)),this._$AV.push(o),i=V[++t]}r!==i?.index&&(e=V1.nextNode(),r++)}return V1.currentNode=L1,M}p(C){let H=0;for(let V of this._$AV)V!==void 0&&(V.strings!==void 0?(V._$AI(C,V,H),H+=V.strings.length-2):V._$AI(C[H])),H++}},A1=class L{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(C,H,V,M){this.type=2,this._$AH=a,this._$AN=void 0,this._$AA=C,this._$AB=H,this._$AM=V,this.options=M,this._$Cv=M?.isConnected??!0}get parentNode(){let C=this._$AA.parentNode,H=this._$AM;return H!==void 0&&C?.nodeType===11&&(C=H.parentNode),C}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(C,H=this){C=e1(this,C,H),k1(C)?C===a||C==null||C===""?(this._$AH!==a&&this._$AR(),this._$AH=a):C!==this._$AH&&C!==M1&&this._(C):C._$litType$!==void 0?this.$(C):C.nodeType!==void 0?this.T(C):A5(C)?this.k(C):this._(C)}O(C){return this._$AA.parentNode.insertBefore(C,this._$AB)}T(C){this._$AH!==C&&(this._$AR(),this._$AH=this.O(C))}_(C){this._$AH!==a&&k1(this._$AH)?this._$AA.nextSibling.data=C:this.T(L1.createTextNode(C)),this._$AH=C}$(C){let{values:H,_$litType$:V}=C,M=typeof V=="number"?this._$AC(C):(V.el===void 0&&(V.el=y1.createElement(p5(V.h,V.h[0]),this.options)),V);if(this._$AH?._$AD===M)this._$AH.p(H);else{let e=new j1(M,this),r=e.u(this.options);e.p(H),this.T(r),this._$AH=e}}_$AC(C){let H=o5.get(C.strings);return H===void 0&&o5.set(C.strings,H=new y1(C)),H}k(C){f2(this._$AH)||(this._$AH=[],this._$AR());let H=this._$AH,V,M=0;for(let e of C)M===H.length?H.push(V=new L(this.O(b1()),this.O(b1()),this,this.options)):V=H[M],V._$AI(e),M++;M<H.length&&(this._$AR(V&&V._$AB.nextSibling,M),H.length=M)}_$AR(C=this._$AA.nextSibling,H){for(this._$AP?.(!1,!0,H);C!==this._$AB;){let V=M5(C).nextSibling;M5(C).remove(),C=V}}setConnected(C){this._$AM===void 0&&(this._$Cv=C,this._$AP?.(C))}},r1=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(C,H,V,M,e){this.type=1,this._$AH=a,this._$AN=void 0,this.element=C,this.name=H,this._$AM=M,this.options=e,V.length>2||V[0]!==""||V[1]!==""?(this._$AH=Array(V.length-1).fill(new String),this.strings=V):this._$AH=a}_$AI(C,H=this,V,M){let e=this.strings,r=!1;if(e===void 0)C=e1(this,C,H,0),r=!k1(C)||C!==this._$AH&&C!==M1,r&&(this._$AH=C);else{let t=C,i,o;for(C=e[0],i=0;i<e.length-1;i++)o=e1(this,t[V+i],H,i),o===M1&&(o=this._$AH[i]),r||=!k1(o)||o!==this._$AH[i],o===a?C=a:C!==a&&(C+=(o??"")+e[i+1]),this._$AH[i]=o}r&&!M&&this.j(C)}j(C){C===a?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,C??"")}},X1=class extends r1{constructor(){super(...arguments),this.type=3}j(C){this.element[this.name]=C===a?void 0:C}},Y1=class extends r1{constructor(){super(...arguments),this.type=4}j(C){this.element.toggleAttribute(this.name,!!C&&C!==a)}},J1=class extends r1{constructor(C,H,V,M,e){super(C,H,V,M,e),this.type=5}_$AI(C,H=this){if((C=e1(this,C,H,0)??a)===M1)return;let V=this._$AH,M=C===a&&V!==a||C.capture!==V.capture||C.once!==V.once||C.passive!==V.passive,e=C!==a&&(V===a||M);M&&this.element.removeEventListener(this.name,this,V),e&&this.element.addEventListener(this.name,this,C),this._$AH=C}handleEvent(C){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,C):this._$AH.handleEvent(C)}},C2=class{constructor(C,H,V){this.element=C,this.type=6,this._$AN=void 0,this._$AM=H,this.options=V}get _$AU(){return this._$AM._$AU}_$AI(C){e1(this,C)}},m5={M:S2,P:D,A:h2,C:1,L:l5,R:j1,D:A5,V:e1,I:A1,H:r1,N:Y1,U:J1,B:X1,F:C2},a0=Z2.litHtmlPolyfillSupport;a0?.(y1,A1),(Z2.litHtmlVersions??=[]).push("3.3.3");var s5=(L,C,H)=>{let V=H?.renderBefore??C,M=V._$litPart$;if(M===void 0){let e=H?.renderBefore??null;V._$litPart$=M=new A1(C.insertBefore(b1(),e),e,void 0,H??{})}return M._$AI(L),M};var O2=globalThis,S=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let C=super.createRenderRoot();return this.renderOptions.renderBefore??=C.firstChild,C}update(C){let H=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(C),this._$Do=s5(H,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return M1}};S._$litElement$=!0,S.finalized=!0,O2.litElementHydrateSupport?.({LitElement:S});var o0=O2.litElementPolyfillSupport;o0?.({LitElement:S});(O2.litElementVersions??=[]).push("4.2.2");var A0=l`
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring) !important; }
  @media (forced-colors: active) {
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: 2px solid CanvasText; }
  }
`,_=l`
  *, *::before, *::after { box-sizing: border-box; }
  button, input, select, textarea { font: inherit; }
  button { color: inherit; }
  a { color: var(--lu-accent); }
  ${A0}
  button, a, input, select, textarea, summary, [tabindex] { scroll-margin-top: calc(var(--lu-top-chrome, 0px) + var(--lu-focus-scroll-clearance, 12px)); scroll-margin-bottom: calc(var(--lu-bottom-bar, 0px) + var(--lu-focus-scroll-clearance, 12px)); }
  .muted { color: var(--lu-ink-2); }
  .caption { color: var(--lu-ink-3); font-size: var(--lu-type-caption); }
  .icon { display: inline-block; flex: none; width: var(--lu-icon, 24px); height: var(--lu-icon, 24px); --mdc-icon-size: var(--lu-icon, 24px); fill: currentColor; }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`,z=l`
  .pill { display: inline-flex; align-items: center; justify-content: center; gap: var(--lu-space-2); min-height: var(--lu-target); padding: 0 var(--lu-space-5); border: 1px solid transparent; border-radius: var(--lu-radius-pill); cursor: pointer; font-size: var(--lu-type-label); font-weight: 600; text-decoration: none; transition: background-color var(--lu-motion-label) var(--lu-ease); }
  .pill:is(:active, [data-pressed]):not(:disabled), .icon-button:is(:active, [data-pressed]), .text-button:is(:active, [data-pressed]) { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); transition: none; }
  .pill.primary { color: var(--lu-accent-ink); background: var(--lu-accent); }
  .pill.secondary { color: var(--lu-ink); background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-rest); }
  .pill.danger { color: var(--lu-danger); background: var(--lu-glass-raised); border-color: color-mix(in srgb, var(--lu-danger) 36%, var(--lu-edge)); }
  .pill:disabled, .pill[aria-disabled="true"] { color: var(--lu-ink-3); background: var(--lu-tile); border-color: var(--lu-edge); cursor: not-allowed; }
  .icon-button { display: inline-grid; flex: none; width: var(--lu-target); height: var(--lu-target); place-items: center; padding: 0; border: 0; border-radius: 50%; color: var(--lu-ink-2); background: transparent; cursor: pointer; }
  .text-button { display: inline-flex; align-items: center; min-height: var(--lu-target); padding: 0 var(--lu-space-3); border: 0; border-radius: var(--lu-radius-pill); color: var(--lu-accent); background: transparent; font: 600 var(--lu-type-label) var(--lu-font); text-decoration: none; cursor: pointer; }
  @media (hover: hover) and (pointer: fine) { .icon-button:hover { color: var(--lu-ink); background: var(--lu-glass-raised); } .pill.secondary:hover:not(:disabled) { background: color-mix(in srgb, var(--lu-glass-raised) 100%, var(--lu-material-hover-wash)); } }
  @media (prefers-reduced-motion: reduce) { .pill { transition: none; } }
`,b7=l`
  .sheet { background: var(--lu-card); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-card); box-shadow: var(--lu-highlight-rest), var(--lu-shadow-rest); }
  .tile { background: var(--lu-tile); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); }
  .raised { background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised), var(--lu-shadow-raised); }
  .status-dot { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--lu-ink-3); }
  .status-dot.ok { background: var(--lu-positive); }
  .status-dot.warn { background: var(--lu-warning); }
  .status-dot.danger { background: var(--lu-danger); }
`;var x5=Symbol.for(""),d0=L=>{if(L?.r===x5)return L?._$litStatic$},u5=L=>({_$litStatic$:L,r:x5});var v5=new Map,b2=L=>(C,...H)=>{let V=H.length,M,e,r=[],t=[],i,o=0,A=!1;for(;o<V;){for(i=C[o];o<V&&(e=H[o],(M=d0(e))!==void 0);)i+=M+C[++o],A=!0;o!==V&&t.push(e),r.push(i),o++}if(o===V&&r.push(C[V]),A){let n=r.join("$$lit$$");(C=v5.get(n))===void 0&&(r.raw=r,v5.set(n,C=r)),H=t}return L(C,...H)},K=b2(d),w7=b2(u),_7=b2(n5);function H2(L,C,H,V={}){return L.dispatchEvent(new CustomEvent(C,{bubbles:!0,composed:!0,...V,detail:H}))}var c=class extends S{get luPrefix(){let C=this.constructor;return C.luRegisteredPrefix||Y2(this.localName,C.luName)}luTag(C){return u5(G1(this.luPrefix,C))}emit(C,H,V){return H2(this,C,H,V)}};c.luName="";c.luDeps=[];c.luRegisteredPrefix="";c.luVersion=o1;function n0(L){return/^[Mm][\s\d.,-]/.test(L)}function k(L,C="icon"){return L?n0(L)?d`<svg class=${C} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${L}></path></svg>`:d`<ha-icon class=${C} .icon=${L} aria-hidden="true"></ha-icon>`:a}var p0=l`
  .pill.secondary:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-glass-raised); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) { color: var(--lu-ink); background-color: var(--lu-reading); border-color: color-mix(in srgb, var(--lu-danger) 55%, var(--lu-edge)); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px color-mix(in srgb, var(--lu-danger) 18%, var(--lu-glass-raised)); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) .icon { color: color-mix(in srgb, var(--lu-danger) 70%, var(--lu-ink)); }
  @media (hover: hover) and (pointer: fine) {
    .pill.secondary:hover:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-material-hover-wash), inset 0 0 0 999px var(--lu-glass-raised); }
  }
`,B=class extends c{constructor(){super(),this.internals=this.attachInternals(),this.kind="secondary",this.icon="",this.iconOnly=!1,this.label="",this.loading=!1,this.disabled=!1,this.href="",this.target="",this.type="button"}get blocked(){return this.disabled||this.loading}click(){this.blocked||this.renderRoot.querySelector(".button")?.click()}onClick(C){if(this.blocked){C.preventDefault(),C.stopImmediatePropagation();return}if(this.href)return;let H=this.internals.form;this.type==="submit"?H?.requestSubmit():this.type==="reset"&&H?.reset()}render(){let C=d`
      ${this.loading?d`<span class="spinner" aria-hidden="true"></span>`:k(this.icon)}
      ${this.iconOnly?a:d`<span class=${this.loading&&!this.icon?"label masked":"label"}><slot>${this.label}</slot></span>`}
    `,V=`button ${this.iconOnly?"icon-button":this.kind==="quiet"?"text-button":"pill"} ${this.kind}${this.loading?" loading":""}${this.icon||this.iconOnly?" has-icon":""}`,M=this.iconOnly?this.label||a:a;if(this.href){let e=this.target==="_blank";return d`<a class=${V} href=${this.disabled?a:this.href} target=${this.target||a} rel=${e?"noopener noreferrer":a}
        role=${this.disabled?"link":a} aria-disabled=${this.disabled?"true":a} aria-busy=${this.loading?"true":a} aria-label=${M} @click=${this.onClick}>${C}</a>`}return d`<button class=${V} type="button" ?disabled=${this.disabled} aria-busy=${this.loading?"true":a} aria-label=${M} @click=${this.onClick}>${C}</button>`}};B.luName="button";B.formAssociated=!0;B.shadowRootOptions={...S.shadowRootOptions,delegatesFocus:!0};B.properties={kind:{type:String,reflect:!0},icon:{type:String},iconOnly:{type:Boolean,attribute:"icon-only",reflect:!0},label:{type:String},loading:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},href:{type:String},target:{type:String},type:{type:String}};B.styles=[_,z,p0,l`
      :host { display: inline-flex; min-width: 0; max-width: 100%; vertical-align: middle; }
      :host([hidden]) { display: none; }
      .button { position: relative; text-decoration: none; min-width: var(--lu-target); max-width: 100%; font-family: var(--lu-font); -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
      .label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .label.masked { color: transparent; }
      .pill .icon, .text-button .icon { --lu-icon: 20px; }
      .text-button { gap: var(--lu-space-2); color: var(--lu-ink); }
      .icon-button { color: var(--lu-ink); }
      .icon-button.secondary { background: var(--lu-glass-raised); box-shadow: var(--lu-highlight-rest); border: 1px solid var(--lu-edge-raised); }
      .icon-button.primary { color: var(--lu-accent-ink); background: var(--lu-accent); }
      .icon-button.danger:not(:disabled, [aria-disabled="true"]) { color: color-mix(in srgb, var(--lu-danger) 70%, var(--lu-ink)); background: color-mix(in srgb, var(--lu-danger) 18%, var(--lu-glass-raised)); border: 1px solid color-mix(in srgb, var(--lu-danger) 55%, var(--lu-edge)); }
      /* Where the browser can pick black or white text for the theme's accent colour, the label stays readable even on a light accent. */
      @supports (color: contrast-color(red)) { .pill.primary:not(:disabled), .icon-button.primary:not(:disabled) { color: contrast-color(var(--lu-accent)); } }
      .button:disabled, .button[aria-disabled="true"] { cursor: not-allowed; }
      .icon-button:disabled, .text-button:disabled, .text-button[aria-disabled="true"], .icon-button[aria-disabled="true"] { opacity: var(--lu-material-disabled-opacity); }
      .button[aria-disabled="true"]:is(:active, [data-pressed]) { background-image: none; }
      @media (hover: hover) and (pointer: fine) {
        .pill.primary:hover:not(:disabled), .icon-button:hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); }
        .text-button:hover:not(:disabled) { background: var(--lu-material-hover-wash); }
      }
      /* Loading: the spinner takes the icon's place (or sits centred over a hidden label), so the width never changes. */
      .spinner { flex: none; width: 18px; height: 18px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; }
      .loading:not(.has-icon) .spinner { position: absolute; inset: 0; margin: auto; }
      .loading { cursor: progress; }
      @media (prefers-reduced-motion: no-preference) { .spinner { animation: lu-spin 0.9s linear infinite; } }
      @keyframes lu-spin { to { transform: rotate(360deg); } }
      @media (forced-colors: active) {
        .button { border: 1px solid ButtonText; }
        .button:disabled, .button[aria-disabled="true"] { border-color: GrayText; color: GrayText; }
      }
    `];var c5="M19,13H5V11H19V13Z",Z5="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",S5="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var h5="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";function f5(L,C,H){if(H<=0)return null;switch(L){case"ArrowRight":case"ArrowDown":return(C+1+H)%H;case"ArrowLeft":case"ArrowUp":return(C-1+H)%H;case"Home":return 0;case"End":return H-1;default:return null}}var q=class extends c{constructor(){super(),this.options=[],this.value="",this.label="",this.disabled=!1}willUpdate(){this.toggleAttribute("data-tall",this.options.length===0||this.options.some(C=>C.count!==void 0||C.icon))}choose(C){this.disabled||C===this.value||(this.value=C,this.emit("lu-change",{value:C}))}onKeydown(C){let H=this.options.findIndex(e=>e.value===this.value),V=f5(C.key,Math.max(0,H),this.options.length);if(V===null)return;C.preventDefault(),this.renderRoot.querySelectorAll("button")[V]?.focus();let M=this.options[V];M&&this.choose(M.value)}onSelect(C){this.choose(C.target.value)}render(){let C=this.options.some(V=>V.value===this.value),H=d`<div class="tray" role="radiogroup" aria-label=${this.label||a} aria-disabled=${this.disabled?"true":a}>
      ${this.options.map((V,M)=>{let e=V.value===this.value,r=e||!C&&M===0,t=V.icon||V.count!==void 0;return d`<button type="button" role="radio" class="segment" aria-checked=${e?"true":"false"} tabindex=${r?0:-1} ?disabled=${this.disabled}
          @click=${()=>this.choose(V.value)} @keydown=${this.onKeydown}>
          <span class="name">${V.label}</span>
          ${t?d`<span class="meta">${k(V.icon)}${V.count??a}</span>`:a}
        </button>`})}
    </div>`;return this.options.length<=3?H:d`${H}<div class="picker">
      <select aria-label=${this.label||a} ?disabled=${this.disabled} @change=${this.onSelect}>
        ${this.options.map(V=>d`<option value=${V.value} .selected=${V.value===this.value}>${V.count===void 0?V.label:`${V.label} (${V.count})`}</option>`)}
      </select>
      ${k(S5)}
    </div>`}};q.luName="segmented";q.properties={options:{attribute:!1},value:{type:String},label:{type:String},disabled:{type:Boolean,reflect:!0}};q.styles=[_,l`
      /* The height is reserved up front, so the page below doesn't shift when the options render. */
      :host { display: block; min-width: 0; max-width: 480px; container-type: inline-size; min-height: calc(var(--lu-target) + var(--lu-space-1) * 2 + 2px); }
      :host([data-tall]) { min-height: calc(var(--lu-row) + var(--lu-space-1) * 2 + 2px); }
      :host([hidden]) { display: none; }
      .tray { display: flex; gap: var(--lu-space-1); padding: var(--lu-space-1); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-control); background: var(--lu-material-well); box-shadow: var(--lu-neumorphic-inset); }
      .segment { position: relative; display: grid; flex: 1 1 0; min-width: 0; min-height: var(--lu-target); align-content: center; justify-items: center; gap: 2px; padding: var(--lu-space-1) var(--lu-space-2); border: 1px solid transparent; border-radius: max(calc(var(--lu-radius-control) - 5px), 6px); color: var(--lu-ink-2); background: transparent; font: 500 var(--lu-type-label)/1.2 var(--lu-font); cursor: pointer; transition: background-color var(--lu-motion-label) var(--lu-ease); -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
      :host([data-tall]) .segment { min-height: var(--lu-row); }
      .segment[aria-checked="true"] { color: var(--lu-ink); background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised); font-weight: 600; }
      .segment[aria-checked="true"]::after { content: ""; position: absolute; top: var(--lu-space-2); right: var(--lu-space-2); width: 6px; height: 6px; border-radius: 50%; background: var(--lu-accent); }
      .segment:is(:active, [data-pressed]):not(:disabled) { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); transition: none; }
      .segment:disabled { cursor: not-allowed; opacity: var(--lu-material-disabled-opacity); }
      @media (hover: hover) and (pointer: fine) { .segment[aria-checked="false"]:hover:not(:disabled) { background: var(--lu-material-hover-wash); } }
      .name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .meta { display: inline-flex; align-items: center; gap: var(--lu-space-1); font-size: var(--lu-type-caption); font-variant-numeric: tabular-nums; }
      .meta .icon { --lu-icon: 14px; }

      /* More than 3 options and a narrow container: a native select instead of squeezed labels. */
      .picker { display: none; position: relative; }
      select { width: 100%; min-height: var(--lu-target); padding: 0 calc(var(--lu-space-3) + 24px) 0 var(--lu-space-4); border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); color: var(--lu-ink); background: var(--lu-glass-raised); color-scheme: inherit; font: 600 var(--lu-type-label)/1.2 var(--lu-font); appearance: none; -webkit-appearance: none; cursor: pointer; text-overflow: ellipsis; }
      select:disabled { opacity: var(--lu-material-disabled-opacity); cursor: not-allowed; }
      .picker .icon { position: absolute; top: 50%; right: var(--lu-space-3); translate: 0 -50%; pointer-events: none; color: var(--lu-ink); }
      @container (max-width: 359px) {
        .tray:has(~ .picker) { display: none; }
        .picker { display: block; }
      }
      @media (prefers-reduced-motion: reduce) { .segment { transition: none; } }
      @media (forced-colors: active) { .segment[aria-checked="true"] { border-color: Highlight; border-width: 2px; } }
    `];function g5(L){if(!Number.isFinite(L))return 0;let C=String(Math.abs(L)),H=/e-(\d+)$/.exec(C);return H?Math.min(10,Number(H[1])+(C.split("e")[0].split(".")[1]?.length??0)):Math.min(10,C.split(".")[1]?.length??0)}function k2(L){let{min:C,step:H}=_1(L);return Math.max(g5(H),g5(C))}function l0(L,C){return Number(L.toFixed(Math.min(10,Math.max(0,C))))}function _1(L){let C=Number.isFinite(L.min)?L.min:0,H=Number.isFinite(L.max)?Math.max(L.max,C):C,V=Number.isFinite(L.step)&&L.step>0?L.step:1;return{min:C,max:H,step:V}}function y2(L){return Math.floor((L.max-L.min)/L.step+1e-9)}function w1(L,C){let H=Math.min(y2(C),Math.max(0,L));return l0(C.min+H*C.step,k2(C))}function w2(L,C){let H=_1(C);return Number.isFinite(L)?w1(Math.round((L-H.min)/H.step),H):H.min}function _2(L,C,H){let V=_1(H);if(!Number.isFinite(L)||C===0)return w2(L,V);let M=(L-V.min)/V.step,e=Math.round(M);return Math.abs(M-e)<1e-9?w1(e+C,V):w1(C>0?Math.ceil(M)+C-1:Math.floor(M)+C+1,V)}function O5(L,C,H){let V=_1(H);return C>0?L>=w1(y2(V),V):L<=V.min}function b5(L,C,H){return new Intl.NumberFormat(H,{minimumFractionDigits:C,maximumFractionDigits:C}).format(L)}function k5(L,C){return C===""?L:/^[%°]/.test(C)?`${L}${C}`:`${L} ${C}`}function y5(L){return L<=0?400:100}function w5(L){switch(L){case"ArrowUp":case"ArrowRight":return 1;case"ArrowDown":case"ArrowLeft":return-1;case"PageUp":return 10;case"PageDown":return-10;case"Home":return"min";case"End":return"max";default:return null}}function _5(L,C,H){let V=_1(H);return C==="min"?V.min:C==="max"?w1(y2(V),V):_2(L,C,V)}var j=class extends c{constructor(){super(),this.holdRepeats=0,this.stopHold=()=>{clearTimeout(this.holdTimer),this.holdTimer=void 0,document.removeEventListener("visibilitychange",this.stopHold)},this.value=0,this.min=0,this.max=100,this.step=1,this.label="",this.unit="",this.error="",this.disabled=!1,this.decreaseLabel="Decrease",this.increaseLabel="Increase"}get range(){return{min:this.min,max:this.max,step:this.step}}disconnectedCallback(){super.disconnectedCallback(),this.stopHold()}willUpdate(C){(C.has("value")||C.has("min")||C.has("max")||C.has("step"))&&(this.value=w2(this.value,this.range))}nudge(C){return this.setValue(_2(this.value,C,this.range))}setValue(C){return this.disabled||C===this.value?!1:(this.value=C,this.emit("lu-change",{value:C}),!0)}startHold(C,H){if(this.disabled||H.pointerType==="mouse"&&H.button!==0||(H.currentTarget.setPointerCapture(H.pointerId),document.addEventListener("visibilitychange",this.stopHold),this.holdRepeats=0,!this.nudge(C)))return;let V=()=>{this.holdTimer=setTimeout(()=>{if(!this.nudge(C))return this.stopHold();this.holdRepeats+=1,V()},y5(this.holdRepeats))};V()}onButtonClick(C,H){H.detail===0&&this.nudge(C)}onKeydown(C){let H=w5(C.key);this.disabled||H===null||C.altKey||C.ctrlKey||C.metaKey||(C.preventDefault(),this.setValue(_5(this.value,H,this.range)))}stepButton(C){let H=C<0,V=this.disabled||O5(this.value,C,this.range);return d`<button class="icon-button step" type="button" tabindex="-1" aria-label=${`${H?this.decreaseLabel:this.increaseLabel} ${this.label}`.trim()} ?disabled=${V}
      @pointerdown=${M=>this.startHold(C,M)} @pointerup=${this.stopHold} @pointercancel=${this.stopHold} @lostpointercapture=${this.stopHold} @blur=${this.stopHold}
      @click=${M=>this.onButtonClick(C,M)} @contextmenu=${M=>M.preventDefault()}>${k(H?c5:Z5)}</button>`}render(){let C=b5(this.value,k2(this.range)),H=k5(C,this.unit);return d`<div class="field">
      <span class="label" id="label">${this.label}</span>
      <div class="control">
        ${this.stepButton(-1)}
        <div class="value" role="spinbutton" tabindex=${this.disabled?a:0} aria-labelledby="label" aria-valuenow=${this.value} aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuetext=${H}
          aria-disabled=${this.disabled?"true":a} aria-invalid=${this.error?"true":a} aria-describedby=${this.error?"error":a} @keydown=${this.onKeydown}>
          <span class="number">${C}</span>${this.unit?d`<span class="unit">${this.unit}</span>`:a}
        </div>
        ${this.stepButton(1)}
      </div>
      ${this.error?d`<p class="error" id="error">${k(h5)}<span>${this.error}</span></p>`:a}
    </div>`}};j.luName="stepper";j.properties={value:{type:Number},min:{type:Number},max:{type:Number},step:{type:Number},label:{type:String},unit:{type:String},error:{type:String},disabled:{type:Boolean,reflect:!0},decreaseLabel:{type:String,attribute:"decrease-label"},increaseLabel:{type:String,attribute:"increase-label"}};j.styles=[_,z,l`
      :host { display: block; min-width: 0; }
      :host([hidden]) { display: none; }
      .field { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--lu-space-1) var(--lu-space-3); min-height: var(--lu-target); }
      .label { flex: 1 1 8rem; min-width: 0; color: var(--lu-ink); font: 500 var(--lu-type-label)/1.25 var(--lu-font); overflow-wrap: anywhere; }
      :host([disabled]) .label { color: var(--lu-ink-3); }
      .control { display: flex; flex: 0 1 auto; align-items: center; gap: var(--lu-space-2); min-width: 0; }
      .value { display: flex; align-items: center; justify-content: center; gap: var(--lu-space-1); min-width: 88px; min-height: var(--lu-target); padding: 0 var(--lu-space-3); border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); color: var(--lu-ink); background: var(--lu-material-well); box-shadow: var(--lu-neumorphic-inset); font: 600 var(--lu-type-body)/1 var(--lu-font); font-variant-numeric: tabular-nums; user-select: none; -webkit-user-select: none; }
      .unit { color: var(--lu-ink); font-size: var(--lu-type-label); font-weight: 500; }
      .step { border: 1px solid var(--lu-edge-raised); color: var(--lu-ink); background: var(--lu-glass-raised); box-shadow: var(--lu-highlight-rest); touch-action: manipulation; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
      .step:is(:active, [data-pressed]):not(:disabled) { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); transition: none; }
      .step:disabled { opacity: var(--lu-material-disabled-opacity); cursor: not-allowed; }
      :host([disabled]) .value { opacity: var(--lu-material-disabled-opacity); }
      .error { flex: 1 1 100%; display: flex; align-items: flex-start; gap: var(--lu-space-2); margin: 0; color: var(--lu-ink); font: 500 var(--lu-type-label)/1.35 var(--lu-font); }
      .error .icon { --lu-icon: 18px; margin-top: 1px; color: color-mix(in srgb, var(--lu-danger) 30%, var(--lu-ink)); }
      .value[aria-invalid="true"] { border-color: var(--lu-danger); }
      @media (hover: hover) and (pointer: fine) { .step:hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); } }
    `];var V2={now:()=>Date.now(),setTimeout:(L,C)=>globalThis.setTimeout(L,C),clearTimeout:L=>globalThis.clearTimeout(L)};function R(L){typeof window>"u"||window.dispatchEvent(new CustomEvent("haptic",{detail:L}))}var O={compact:680,wide:900,short:500,phone:600,smartMinHeight:440,hysteresis:20};var L2={press:90,label:120,focus:150,card:180,layer:220,exit:180,scroll:300,reduce:120,reorder:600,hold:1500},h={handleDismiss:24,anywhereDismiss:72,slop:10,dismissMs:160,resetMs:180,clickGuardMs:400};var T5=L=>(...C)=>({_$litDirective$:L,values:C}),M2=class{constructor(C){}get _$AU(){return this._$AM._$AU}_$AT(C,H,V){this._$Ct=C,this._$AM=H,this._$Ci=V}_$AS(C,H){return this.update(C,H)}update(C,H){return this.render(...H)}};var P5=new Map,T1=new WeakMap;function m0(L){let C=P5.get(L);return C||(C=new IntersectionObserver(H=>{for(let V of H)for(let M of T1.get(V.target)??[])M(V.isIntersecting)},{rootMargin:L}),P5.set(L,C)),C}function B5(L,C,H="0px"){if(typeof IntersectionObserver>"u")return C(!0),()=>{};let V=T1.get(L);V||T1.set(L,V=new Set),V.add(C);let M=m0(H);return M.observe(L),()=>{let e=T1.get(L);e?.delete(C),(!e||e.size===0)&&(T1.delete(L),M.unobserve(L))}}var P1=class{constructor(C,H={}){this.visible=!1,this._host=C,this._rootMargin=H.rootMargin??"0px",this._target=H.target,this._onChange=H.onChange,C.addController(this)}hostConnected(){this.observe()}hostDisconnected(){this._stop?.(),this._stop=void 0,this.visible=!1}observe(){this._stop?.();let C=this._target?this._target():this._host;C&&(this._stop=B5(C,H=>{H!==this.visible&&(this.visible=H,this._onChange?.(H),this._host.requestUpdate())},this._rootMargin))}};var s0='button, a[href], [role="radio"], [role="option"], [role="tab"], summary, [data-press]';function R5(L){let C=null,H=0,V=["pointerup","pointercancel","dragstart","contextmenu"],M=t=>{let i=t?window.addEventListener.bind(window):window.removeEventListener.bind(window);for(let o of V)i(o,e,!0);i("scroll",e,{capture:!0,passive:!0})};function e(){window.clearTimeout(H);let t=C;C=null,M(!1),t&&window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>t.removeAttribute("data-pressed")))}let r=t=>{let i=t;if(!(i.pointerType==="mouse"&&i.button!==0)){for(let o of i.composedPath())if(!(!(o instanceof HTMLElement)||!o.matches(s0))){if(o.disabled||o.getAttribute("aria-disabled")==="true")return;e(),C=o,o.setAttribute("data-pressed",""),H=window.setTimeout(e,1500),M(!0);return}}};return L.addEventListener("pointerdown",r,{capture:!0,passive:!0}),()=>{L.removeEventListener("pointerdown",r,!0),e()}}function B1(L){return typeof L=="object"&&L!==null&&!Array.isArray(L)}function F5(L){queueMicrotask(()=>{throw L})}function t1(){let L=document.activeElement;for(;L instanceof HTMLElement&&L.shadowRoot?.activeElement;)L=L.shadowRoot.activeElement;return L instanceof HTMLElement?L:null}function E5(){return typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches}function T2(){return typeof matchMedia=="function"&&matchMedia("(hover: none) and (pointer: coarse)").matches}function R1(L){return L instanceof HTMLTextAreaElement?!0:L instanceof HTMLInputElement?["text","search","email","url","tel","password","number",""].includes(L.type):L instanceof HTMLElement&&L.isContentEditable}function $5(L){let C=H=>L(H);return window.addEventListener("popstate",C),()=>window.removeEventListener("popstate",C)}function D5(L){return window.addEventListener("location-changed",L),()=>window.removeEventListener("location-changed",L)}function N5(L){return B1(L)&&B1(L.lu)?L.lu:{}}function d1(L){let C=N5(L).layer;if(!B1(C))return 0;let H=C.seq;return typeof H=="number"&&Number.isFinite(H)&&H>0?H:0}function I5(L,C){let H=B1(L)?L:{},V={...N5(H)};for(let[M,e]of Object.entries(C))e===void 0?delete V[M]:V[M]=e;return{...H,lu:V}}var v0=1e3,P2=1,W5=Symbol.for("lucent-ha:layers"),B2=class{constructor(C){this.apiVersion=P2,this._stack=[],this._queue=[],this._waiting=!1,this._timer=null,this._pumping=!1,this._settled=[],this._callbacks=[],this._draining=!1,this._env=C,this._nextSeq=Math.max(1,Math.floor(C.clock.now())),this._stopListening=C.addPopstate(V=>this._onPopstate(V.state)),this._stopLocation=C.addLocationChanged(()=>this._onLocationChanged());let H=d1(C.history.state);H>0&&(this._queue.push({kind:"pop",count:1,top:H}),this._pump())}pushLayer(C,H){let V={id:C,onClose:H,seq:0,open:!0,pushed:!1};return this._stack.push(V),this._queue.push({kind:"push",layer:V}),this._pump(),{id:C,get open(){return V.open},close:(M="api")=>this._close(V,M)}}closeTopLayer(C="api"){let H=this._stack[this._stack.length-1];return H===void 0?!1:(this._close(H,C),!0)}layerDepth(){return this._stack.length}releaseLayers(C){let H=this._stack.splice(0),V=0;for(let M of H)M.open=!1,M.pushed&&V++;return this._notifyClosed(H.reverse(),C),this._pump(),V}whenSettled(){return!this._waiting&&this._queue.length===0?null:new Promise(C=>{this._settled.push(C)})}dispose(){this._stopListening(),this._stopLocation(),this._endWait(),this._stack=[],this._queue=[],this._resolveSettled()}_close(C,H){let V=this._stack.indexOf(C);if(V<0)return;let M=this._stack.splice(V),e=0,r=0;for(let t of M)t.open=!1,t.pushed&&(e++,r=Math.max(r,t.seq));if(e>0){let t=this._queue[this._queue.length-1];t?.kind==="pop"?t.count+=e:this._queue.push({kind:"pop",count:e,top:r})}this._notifyClosed(M.reverse(),H),this._pump()}_onPopstate(C){this._endWait();let H=d1(C),V=this._stack.filter(e=>e.pushed&&e.seq>H);if(V.length>0){this._stack=this._stack.filter(e=>!V.includes(e));for(let e of V)e.open=!1}H>0&&!this._stack.some(e=>e.pushed&&e.seq===H)&&!this._queue.some(e=>e.kind==="pop")&&this._queue.unshift({kind:"pop",count:1,top:H}),this._notifyClosed(V.reverse(),"back"),this._pump()}_onLocationChanged(){let C;for(let H of this._stack)H.pushed&&(C=H);C===void 0||d1(this._env.history.state)===C.seq||this.releaseLayers("navigate")}_pump(){if(!this._pumping){this._pumping=!0;try{for(;!this._waiting&&this._queue.length>0;){let C=this._queue.shift();C?.kind==="push"?this._writeEntry(C.layer):C?.kind==="pop"&&this._startPop(C.count,C.top)}}finally{this._pumping=!1}!this._waiting&&this._queue.length===0&&this._resolveSettled()}}_writeEntry(C){if(!C.open)return;let{history:H}=this._env,V=Math.max(this._nextSeq,d1(H.state)+1);try{H.pushState(I5(H.state,{layer:{id:C.id,seq:V}}),"")}catch(M){this._env.onError(M);return}C.seq=V,C.pushed=!0,this._nextSeq=V+1}_startPop(C,H){d1(this._env.history.state)===H&&(this._waiting=!0,this._timer=this._env.clock.setTimeout(()=>{this._timer=null,this._waiting=!1,this._pump()},v0),this._env.history.go(-C))}_endWait(){this._timer!==null&&this._env.clock.clearTimeout(this._timer),this._timer=null,this._waiting=!1}_resolveSettled(){for(let C of this._settled.splice(0))C()}_notifyClosed(C,H){for(let V of C)this._callbacks.push({layer:V,reason:H});if(!this._draining){this._draining=!0;try{for(let V=this._callbacks.shift();V!==void 0;V=this._callbacks.shift())try{V.layer.onClose(V.reason)}catch(M){this._env.onError(M)}}finally{this._draining=!1}}}};function x0(L={}){return new B2({history:L.history??window.history,addPopstate:L.addPopstate??$5,addLocationChanged:L.addLocationChanged??D5,clock:L.clock??V2,onError:L.onError??F5})}function u0(){let L=globalThis,C=L[W5];if(C===void 0){let H=x0();return L[W5]=H,H}if(C.apiVersion!==P2)throw new Error(`lucent-ha: the page already has a layer manager with apiVersion ${String(C.apiVersion)}, this copy needs ${P2}`);return C}function U5(L,C){return u0().pushLayer(L,C)}var{I:B4}=m5;var c0={},G5=(L,C=c0)=>L._$AH=C;var Q5=T5(class extends M2{constructor(){super(...arguments),this.key=a}render(L,C){return this.key=L,C}update(L,[C,H]){return C!==this.key&&(G5(L),this.key=C),H}});var e2="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",z5="M20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.76,4 13.5,4.11 14.2,4.31L15.77,2.74C14.61,2.26 13.34,2 12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12M7.91,10.08L6.5,11.5L11,16L21,6L19.59,4.58L11,13.17L7.91,10.08Z",K5="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var R2={standard:4e3,action:5e3,error:8e3},q5=0;function F2(){return q5+=1,`lu-toast-${q5}`}function Z0(L,C,H){let V=L==="error"?R2.error:R2.standard;if(C!==void 0&&!Number.isNaN(C)&&C>=0){if(C===0||C===1/0)return 0;V=C}return H?Math.max(V,R2.action):V}var r2=class{constructor(C={}){this._current=null,this._waiting=[],this._generation=0,this._timer=null,this._deadline=0,this._remaining=0,this._holds=new Set,this._scheduler=C.scheduler??V2,this._onChange=C.onChange}get current(){return this._current?.toast??null}get pending(){return this._waiting.length}show(C){let H=C.id??F2(),V={id:H,dismiss:()=>this.dismiss(H)};if(!C.message)return V;let M=C.actionLabel??"",e=C.onAction,r=M!==""&&e!==void 0,t={id:H,message:C.message,kind:C.kind??"info",actionLabel:r?M:"",onAction:r?e:void 0,durationMs:Z0(C.kind,C.durationMs,r)};if(this._current?.toast.id===H)return this._present(t),V;let i=this._waiting.findIndex(o=>o.id===H);return i>=0?this._waiting[i]=t:this._current?this._waiting.push(t):this._present(t),V}dismiss(C){if(C===void 0||this._current?.toast.id===C){this._current&&this._closeCurrent();return}this._waiting=this._waiting.filter(H=>H.id!==C)}pause(C){if(this._holds.has(C))return;let H=this._holds.size===0;this._holds.add(C),H&&this._timer!==null&&(this._remaining=Math.max(0,this._deadline-this._scheduler.now()),this._clearTimer())}resume(C){!this._holds.delete(C)||this._holds.size>0||this._current&&this._current.toast.durationMs>0&&this._arm(this._remaining)}runAction(){let C=this._current?.entry.onAction;return C?(this._closeCurrent(),C(),!0):!1}takeAll(){let C=this._current?[this._current.entry,...this._waiting]:[...this._waiting];return this.clear(),C.map(H=>({id:H.id,message:H.message,kind:H.kind,actionLabel:H.actionLabel,onAction:H.onAction,durationMs:H.durationMs}))}clear(){this._clearTimer(),this._waiting=[],this._holds.clear(),this._current&&(this._current=null,this._onChange?.(null))}_present(C){this._clearTimer(),this._generation+=1,this._current={toast:{id:C.id,message:C.message,kind:C.kind,actionLabel:C.actionLabel,durationMs:C.durationMs,generation:this._generation},entry:C},this._remaining=C.durationMs,C.durationMs>0&&this._holds.size===0&&this._arm(C.durationMs),this._onChange?.(this._current.toast)}_closeCurrent(){this._clearTimer(),this._current=null;let C=this._waiting.shift();C?this._present(C):this._onChange?.(null)}_arm(C){this._clearTimer();let H=this._generation;this._deadline=this._scheduler.now()+C,this._timer=this._scheduler.setTimeout(()=>{this._current?.toast.generation===H&&(this._timer=null,this._closeCurrent())},C)}_clearTimer(){this._timer!==null&&(this._scheduler.clearTimeout(this._timer),this._timer=null)}};var F1=new Set,j5=!1;function X5(L){return F1.add(L),()=>{F1.delete(L)}}function Y5(L){for(let C of F1)C.dismiss(L)}function n1(L,C){let H={...C,id:C.id??F2()};if(H2(L,"lu-toast",H,{cancelable:!0})){let M,e=1/0;for(let r of F1){let t=S0(r,L);t<e&&(M=r,e=t)}M?.show(H)}return F1.size===0&&!j5&&(j5=!0,console.warn("lucent-ha: showToast() found no toast host. Put your content inside the toolkit's root or app-shell element (they show toasts).")),{id:H.id,dismiss:()=>Y5(H.id)}}function S0(L,C){let H=0;for(let V=L;V;V=V.parentNode??V.host??null){if(V===C)return H;H+=1}return 1/0}function J5(){return typeof HTMLElement<"u"&&"popover"in HTMLElement.prototype}var N=class extends c{constructor(){super(),this._queue=new r2({onChange:C=>this._onChange(C)}),this._watchingVisibility=!1,this._onVisibility=()=>{document.hidden?this._queue.pause("hidden"):this._queue.resume("hidden")},this._holdPointer=()=>this._queue.pause("pointer"),this._releasePointer=()=>this._queue.resume("pointer"),this._holdFocus=()=>this._queue.pause("focus"),this._releaseFocus=C=>{C.relatedTarget instanceof Node&&this.renderRoot.contains(C.relatedTarget)||this._queue.resume("focus")},this._runAction=()=>{this._queue.runAction()},this._dismiss=()=>this._queue.dismiss(),this.dismissLabel="Dismiss",this._view=null,this._announce=""}connectedCallback(){super.connectedCallback(),this._unregister=X5(this)}disconnectedCallback(){super.disconnectedCallback(),this._unregister?.(),this._unregister=void 0,this._queue.clear(),clearTimeout(this._leaveTimer),this._view=null}show(C){return this._queue.show(C)}dismiss(C){this._queue.dismiss(C)}takeAll(){return this._queue.takeAll()}_onChange(C){if(clearTimeout(this._leaveTimer),this._queue.resume("pointer"),this._queue.resume("focus"),C){this._view={toast:C,leaving:!1},this._announce=C.message,this._watchVisibility(!0);return}this._announce="",this._watchVisibility(!1),this._view&&(this._view={toast:this._view.toast,leaving:!0},this._leaveTimer=setTimeout(()=>{this._view=null},L2.exit))}_watchVisibility(C){C!==this._watchingVisibility&&(this._watchingVisibility=C,C?(document.addEventListener("visibilitychange",this._onVisibility),this._onVisibility()):(document.removeEventListener("visibilitychange",this._onVisibility),this._queue.resume("hidden")))}updated(C){if(!C.has("_view"))return;let H=this.renderRoot.querySelector(".toast");H&&J5()&&!H.matches(":popover-open")&&H.showPopover()}_renderToast(C){let{toast:H,leaving:V}=C,M=H.kind==="success"?k(z5,"icon mark"):H.kind==="error"?k(K5,"icon mark"):a;return d`<div class="toast ${H.kind}${V?" leaving":""}" popover=${J5()?"manual":a}
      @pointerenter=${this._holdPointer} @pointerleave=${this._releasePointer} @focusin=${this._holdFocus} @focusout=${this._releaseFocus}>
      ${M}
      <span class="message">${H.message}</span>
      ${H.actionLabel?d`<button class="text-button action" type="button" @click=${this._runAction}>${H.actionLabel}</button>`:a}
      <button class="icon-button dismiss" type="button" aria-label=${this.dismissLabel} @click=${this._dismiss}>${k(e2)}</button>
    </div>`}render(){let C=this._view;return d`<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this._announce}</div>${C?Q5(C.toast.generation,this._renderToast(C)):a}`}};N.luName="toast";N.properties={dismissLabel:{type:String,attribute:"dismiss-label"},_view:{state:!0},_announce:{state:!0}};N.styles=[_,z,l`
      :host { display: contents; }
      .toast {
        position: fixed; inset: auto auto calc(max(var(--lu-bottom-bar, 0px), var(--lu-safe-bottom, 0px)) + var(--lu-space-4)) 50%; translate: -50% 0;
        display: flex; align-items: center; gap: var(--lu-space-2); width: max-content; max-width: min(560px, calc(100vw - 2 * var(--lu-space-4)));
        margin: 0; padding: var(--lu-space-1) var(--lu-space-1) var(--lu-space-1) var(--lu-space-4); overflow: visible;
        border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-row); color: var(--lu-ink); background: var(--lu-sheet);
        box-shadow: var(--lu-highlight-rest), var(--lu-shadow-raised); font: 500 var(--lu-type-label)/1.35 var(--lu-font);
        animation: toast-in var(--lu-motion-layer) var(--lu-ease) both;
      }
      .toast:not([popover]) { z-index: var(--lu-z-popup); }
      .toast[popover]:not(:popover-open) { display: none; }
      .toast.leaving { pointer-events: none; animation: toast-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      .mark { --lu-icon: 20px; }
      .success .mark { color: var(--lu-positive); }
      .error .mark { color: var(--lu-danger); }
      .message { min-width: 0; overflow-wrap: anywhere; }
      .action, .dismiss { flex: none; }
      @keyframes toast-in { from { opacity: 0; transform: translateY(var(--lu-travel-toast)); } }
      @keyframes toast-out { to { opacity: 0; transform: translateY(var(--lu-travel-toast)); } }
    `];function C3(L,C){return L==="none"&&C==="coarse"?"touch":L==="hover"&&C==="fine"?"fine":"mixed"}function E1(L,C,H,V){return L>=C-(H?V:0)}function h0(L,C,H){if(C)return"rail";let V=O.hysteresis;return E1(L,O.wide,H==="tabs",V)?"tabs":E1(L,O.compact,H==="tabs"||H==="pills",V)?"pills":"bottom"}function H3(L,C){let H=O.hysteresis,V=L.pointer==="touch",M=L.height<=O.short+(C?.short?H:0),e=L.viewportWidth??L.width,r=E1(e,O.wide,C?.profile==="smart",H),t=L.height>=O.smartMinHeight-(C?.profile==="smart"?H:0),i;return V&&M&&r&&t?i="smart":!E1(L.width,O.phone,C?.profile&&C.profile!=="phone",H)||V&&M?i="phone":V||!E1(L.width,O.wide,C?.profile==="desktop",H)?i="tablet":i="desktop",{profile:i,short:M,touch:V,nav:h0(L.width,M,C?.nav)}}function f0(){return R1(t1())}function g0(){if(typeof matchMedia!="function")return"mixed";let L=matchMedia("(hover: hover)").matches?"hover":matchMedia("(hover: none)").matches?"none":void 0,C=matchMedia("(pointer: fine)").matches?"fine":matchMedia("(pointer: coarse)").matches?"coarse":"none";return C3(L,C)}var t2=class{constructor(C,H={}){this.width=0,this.height=0,this.state={profile:"tablet",short:!1,touch:!1,nav:"pills"},this._resolved=!1,this._frame=0,this._refresh=()=>{this._apply(this._host.clientWidth)},this._host=C,this._card=H.mode==="card",this._onChange=H.onChange,C.addController(this)}hostConnected(){typeof ResizeObserver<"u"&&(this._observer=new ResizeObserver(()=>this._schedule()),this._observer.observe(this._host)),this._card||(window.addEventListener("resize",this._refresh),window.addEventListener("orientationchange",this._refresh)),this._apply(this._host.clientWidth)}hostDisconnected(){this._observer?.disconnect(),this._observer=void 0,this._frame&&window.cancelAnimationFrame(this._frame),this._frame=0,window.removeEventListener("resize",this._refresh),window.removeEventListener("orientationchange",this._refresh)}measure(){this._apply(this._host.clientWidth)}_schedule(){this._frame||(this._frame=window.requestAnimationFrame(()=>{this._frame=0,this._apply(this._host.clientWidth)}))}_apply(C){let H=Math.round(C);if(H<=0)return;let V=this.height,M=this._card?1e3:Math.round(window.innerHeight);!this._card&&this._resolved&&M<V&&f0()&&(M=V);let e=g0(),r=this._card?H:Math.round(window.innerWidth),t=H3({width:H,height:M,viewportWidth:r,pointer:e},this._resolved?this.state:void 0),i=this.state;if(!(!this._resolved||Math.abs(H-this.width)>1||M!==this.height||t.profile!==i.profile||t.short!==i.short||t.touch!==i.touch||t.nav!==i.nav))return;this.width=H,this.height=M,this.state=t,this._resolved=!0;let A=this._host;A.setAttribute("data-lu-profile",t.profile),A.toggleAttribute("data-lu-short",t.short),A.toggleAttribute("data-lu-touch",t.touch),this._card?A.removeAttribute("data-lu-nav"):A.setAttribute("data-lu-nav",t.nav),A.requestUpdate(),this._onChange?.(t)}};var V3=l`
  :host {
    /* ---- colour roles, resolved from the host theme ---- */
    --lu-accent: var(--primary-color);
    --lu-accent-ink: var(--text-primary-color, var(--primary-background-color));
    --lu-ink: var(--primary-text-color);
    --lu-ink-2: var(--secondary-text-color, var(--primary-text-color));
    --lu-ink-3: var(--disabled-text-color, var(--secondary-text-color));
    --lu-ink-readable: var(--primary-text-color);
    --lu-positive: var(--success-color, var(--state-active-color, var(--primary-color)));
    --lu-warning: var(--warning-color, var(--primary-color));
    --lu-danger: var(--error-color, var(--primary-color));
    --lu-info: var(--info-color, var(--primary-color));
    --lu-live: var(--error-color, var(--primary-color));
    --lu-canvas: var(--primary-background-color);
    --lu-card: var(--ha-card-background, var(--card-background-color));
    --lu-glass: var(--lu-card);
    /* What Home Assistant's own dialogs are made of: a surface that stays readable when the theme's cards are glass. */
    --lu-sheet: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--card-background-color)));
    --lu-edge: var(--ha-card-border-color, var(--divider-color));
    --lu-tile: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
    --lu-glass-raised: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    --lu-edge-raised: color-mix(in srgb, var(--primary-text-color) 22%, transparent);
    --lu-track-off: color-mix(in srgb, var(--primary-text-color) 16%, transparent);
    --lu-track-readable: color-mix(in srgb, var(--primary-text-color) 60%, transparent);
    --lu-accent-soft: color-mix(in srgb, var(--primary-color) 18%, transparent);
    --lu-scrim: color-mix(in srgb, var(--primary-background-color) 70%, transparent);
    --lu-focus: var(--primary-text-color);
    --lu-focus-ink: var(--primary-background-color);
    --lu-focus-wash: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    /* A near-opaque reading surface for text that sits on photos, video or a scrolling page (uncontrolled backgrounds). */
    --lu-reading: color-mix(in srgb, var(--primary-background-color) 88%, transparent);
    /* The app bar: Home Assistant's header colours over an opaque base, so it stays readable over scrolling content in glass themes. */
    --lu-bar-ink: var(--app-header-text-color, var(--primary-text-color));
    --lu-bar-tint: var(--app-header-background-color, var(--card-background-color));
    --lu-bar-edge: var(--app-header-border-bottom, 1px solid var(--lu-edge));

    /* ---- materials (LANGUAGE.md section 2) ---- */
    --lu-material-canvas: var(--lu-canvas);
    --lu-material-sheet: var(--lu-card);
    --lu-material-card: var(--lu-card);
    --lu-material-well: color-mix(in srgb, var(--primary-background-color) 30%, transparent);
    --lu-material-control: var(--lu-focus-wash);
    --lu-material-overlay: var(--lu-sheet);
    --lu-material-edge: var(--lu-edge);
    --lu-material-edge-width: var(--ha-card-border-width, 1px);
    --lu-material-hover-wash: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
    --lu-material-selected-wash: var(--lu-material-hover-wash);
    --lu-material-press-wash: color-mix(in srgb, var(--primary-text-color) 10%, transparent);
    --lu-material-disabled-opacity: .55;

    /* ---- shape, space, targets ---- */
    --lu-radius-card: var(--ha-card-border-radius, 24px);
    --lu-radius-sheet: max(var(--lu-radius-card), 28px);
    --lu-radius-tile: max(calc(var(--lu-radius-card) - 4px), 8px);
    --lu-radius-row: max(calc(var(--lu-radius-card) - 6px), 8px);
    --lu-radius-control: max(calc(var(--lu-radius-card) - 10px), 6px);
    --lu-radius-pill: 999px;
    --lu-target: 48px;
    --lu-row: 56px;
    --lu-space-1: 4px;
    --lu-space-2: 8px;
    --lu-space-3: 12px;
    --lu-space-4: 16px;
    --lu-space-5: 20px;
    --lu-space-6: 24px;
    --lu-space-7: 32px;
    --lu-space-8: 40px;
    --lu-edge-x: 16px;
    --lu-edge-y: 16px;
    --lu-gutter: 16px;
    --lu-blur: 0px;
    /* Glass themes blur what is behind Home Assistant's own dialogs; sheets follow the same variables (T0 adds none of its own). */
    --lu-sheet-blur: var(--ha-dialog-surface-backdrop-filter, none);
    --lu-scrim-blur: var(--ha-dialog-scrim-backdrop-filter, none);

    /* ---- light, depth, focus ---- */
    --lu-highlight-rest: inset 0 1px 0 color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    --lu-highlight-raised: inset 0 1px 0 color-mix(in srgb, var(--primary-text-color) 18%, transparent);
    /* Shadows: rest is the theme's own card shadow (never a second one); raised, pressed and overlay are neutral black lighting, readable on light and dark. */
    --lu-shadow-rest: var(--ha-card-box-shadow, none);
    --lu-shadow-raised: 0 10px 24px rgba(0, 0, 0, .22);
    --lu-shadow-pressed: 0 4px 10px rgba(0, 0, 0, .18);
    --lu-shadow-overlay: var(--dialog-box-shadow, 0 16px 48px rgba(0, 0, 0, .28));
    --lu-neumorphic-light: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    --lu-neumorphic-shade: color-mix(in srgb, var(--primary-background-color) 30%, transparent);
    --lu-neumorphic-raised: -2px -2px 4px var(--lu-neumorphic-light), 2px 2px 4px var(--lu-neumorphic-shade);
    --lu-neumorphic-inset: inset 2px 2px 4px var(--lu-neumorphic-shade), inset -2px -2px 4px var(--lu-neumorphic-light);
    --lu-sheen: linear-gradient(135deg, var(--lu-material-hover-wash), transparent 60%);
    /* Focus lands as light on the existing material: a lit edge, a faint wash and a 2px landing bar in ink. */
    --lu-focus-indicator: 2px;
    --lu-focus-indicator-inset: 12px;
    --lu-focus-scroll-clearance: 12px;
    --lu-focus-ring: var(--lu-highlight-raised), inset 0 0 0 999px var(--lu-focus-wash), inset 0 calc(var(--lu-focus-indicator) * -1) 0 var(--lu-ink);

    /* ---- type ---- */
    --lu-font: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
    --lu-type-display: 56px;
    --lu-type-title: 24px;
    --lu-type-body: 16px;
    --lu-type-label: 14px;
    --lu-type-caption: 12px;
    --lu-type-numeral: tabular-nums;
    --lu-type-numeral-size: 20px;

    /* ---- motion ---- */
    --lu-ease: cubic-bezier(.33, 1, .68, 1);
    --lu-ease-press: cubic-bezier(.2, 0, 0, 1);
    --lu-ease-exit: cubic-bezier(.4, 0, 1, 1);
    --lu-motion-press: 90ms;
    --lu-motion-label: 120ms;
    --lu-motion-focus: 150ms;
    --lu-motion-card: 180ms;
    --lu-motion-layer: 220ms;
    --lu-motion-scroll: 300ms;
    --lu-motion-exit: 180ms;
    --lu-motion-reduce: 120ms;
    --lu-motion-reorder: 600ms;
    --lu-hold: 1500ms;
    --lu-scale-pressed: .97;
    --lu-scale-raised-row: 1.02;
    --lu-scale-raised-card: 1.03;
    --lu-scale-raised-button: 1.04;
    --lu-scale-raised-tile: 1.12;
    --lu-lift-raised: 4px;
    --lu-travel-layer: 16px;
    --lu-travel-drawer: 24px;
    --lu-travel-toast: 8px;

    /* ---- effect permissions (tier T0: nothing extra) ---- */
    --lu-tier-cached-blur: 0;
    --lu-tier-live-blur: 0;
    --lu-tier-sheen: 0;
    --lu-tier-soft-shadow: 0;
    --lu-tier-neumorphic: 0;
    --lu-tier-ambient: 0;

    /* ---- safe areas: Home Assistant's own tokens (the content insets exclude its sidebar) ---- */
    --lu-safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
    --lu-safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
    --lu-safe-left: var(--safe-area-content-inset-left, var(--safe-area-inset-left, env(safe-area-inset-left, 0px)));
    --lu-safe-right: var(--safe-area-content-inset-right, var(--safe-area-inset-right, env(safe-area-inset-right, 0px)));

    /* ---- shell: sizes the app shell publishes and consumers can build on ---- */
    --lu-app-bar: 56px;
    /* Measured by the shell: the whole sticky top chrome (app bar + pills row), the fixed bottom bar incl. its safe area, the rail width. */
    --lu-top-chrome: var(--lu-app-bar);
    --lu-bottom-bar: 0px;
    --lu-rail: 72px;
    --lu-rail-w: 0px;
    --lu-content-max: 1600px;
    --lu-content-max-text: 1100px;
    --lu-tile-min: 176px;
    --lu-tile-min-camera: 360px;
    --lu-tile-min-species: 176px;
    --lu-tile-min-visit: 280px;
    --lu-tile-max: 560px;
    --lu-sheet-max: 90dvh;
    /* Stacking bands: all below Home Assistant's own sidebar and drawer (6) and dialogs. */
    --lu-z-content: 0;
    --lu-z-raised: 1;
    --lu-z-sticky: 2;
    --lu-z-chrome: 3;
    --lu-z-popup: 4;
  }
  :host([data-lu-profile="phone"]) { --lu-row: 56px; --lu-type-display: 48px; --lu-type-title: 24px; --lu-type-body: 16px; --lu-type-label: 14px; --lu-type-caption: 12px; --lu-edge-x: 16px; --lu-edge-y: 16px; --lu-gutter: 12px; }
  :host([data-lu-profile="tablet"]) { --lu-row: 56px; --lu-type-display: 56px; --lu-type-title: 28px; --lu-type-body: 16px; --lu-type-label: 16px; --lu-type-caption: 13px; --lu-edge-x: 24px; --lu-edge-y: 24px; --lu-gutter: 24px; }
  :host([data-lu-profile="desktop"]) { --lu-row: 52px; --lu-type-display: 56px; --lu-type-title: 28px; --lu-type-body: 16px; --lu-type-label: 14px; --lu-type-caption: 12px; --lu-edge-x: 32px; --lu-edge-y: 24px; --lu-gutter: 24px; }
  :host([data-lu-profile="smart"]) { --lu-target: 64px; --lu-row: 64px; --lu-type-display: 72px; --lu-type-title: 28px; --lu-type-body: 20px; --lu-type-label: 18px; --lu-type-caption: 16px; --lu-edge-x: 24px; --lu-edge-y: 20px; --lu-gutter: 16px; }
  :host([data-lu-short]) { --lu-app-bar: 48px; --lu-sheet-max: 94dvh; --lu-edge-y: 12px; }
  @media (prefers-reduced-motion: reduce) {
    :host { --lu-scale-pressed: 1; --lu-scale-raised-row: 1; --lu-scale-raised-card: 1; --lu-scale-raised-button: 1; --lu-scale-raised-tile: 1; --lu-lift-raised: 0px; --lu-travel-layer: 0px; --lu-travel-drawer: 0px; --lu-travel-toast: 0px; --lu-motion-press: 0ms; --lu-motion-focus: 0ms; --lu-motion-card: 0ms; --lu-motion-layer: 120ms; --lu-motion-exit: 120ms; --lu-motion-scroll: 0ms; }
  }
`;var I=class extends c{get panelWidth(){return this._profile?.width??0}get profile(){return this._profile?.state}constructor(){super(),this._profile=null,this._profileMode=null,this._stopPresses=null,this._onToast=C=>{let H=this.renderRoot.querySelector("[data-toast]");H&&(H.show(C.detail),C.preventDefault(),C.stopPropagation())},this.mode="card"}connectedCallback(){this._syncProfile(),super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this._stopPresses??=R5(this)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._stopPresses?.(),this._stopPresses=null}willUpdate(C){C.has("mode")&&this._syncProfile()}_syncProfile(){this._profile&&this._profileMode===this.mode||(this._profile&&(this._profile.hostDisconnected(),this.removeController(this._profile)),this._profile=new t2(this,{mode:this.mode==="panel"?"panel":"card",onChange:C=>{this.emit("lu-profile-change",C)}}),this._profileMode=this.mode)}render(){return K`<slot></slot><${this.luTag("toast")} data-toast></${this.luTag("toast")}>`}};I.luName="root";I.luDeps=[N];I.properties={mode:{type:String,reflect:!0}};I.styles=[V3,_,l`
    :host { display: block; container-type: inline-size; color: var(--lu-ink); font-family: var(--lu-font); }
  `];var E2=L=>L??a;function O0(){return{get top(){return(document.scrollingElement??document.documentElement).scrollTop},scrollTo(L){window.scrollTo({top:L,behavior:"instant"})},target:window,get element(){return document.scrollingElement??document.documentElement}}}function L3(L){let C=L;for(;C;){let H=C.luScroller;if(H&&C!==L)return H;C=C.parentNode??C.host??null}return O0()}var i2=class{constructor(C,H){this.phase="closed",this._layer=null,this._reason="api",this._wanted={history:!1,layer:"sheet"},this._effects=C,this._push=H}open(C){this._wanted=C,this.phase==="closed"&&(this._effects.show(),this.phase="open",C.history&&this._push&&(this._layer=this._push(C.layer,H=>this._layerClosed(H))))}close(C){if(this.phase!=="open")return!1;this.phase="closing",this._reason=C,this._effects.setOpen(!1);let H=this._layer;return this._layer=null,H?.open&&H.close(C),this._effects.exit(C),!0}exited(){this.phase==="closing"&&(this.phase="closed",this._effects.closed(this._reason),this._effects.wantsOpen()&&this.open(this._wanted))}dispose(){let C=this._layer;this._layer=null,this.phase="closed",C?.open&&C.close("api")}_layerClosed(C){this._layer=null,this.close(C==="back"?"back":"api")}};function e3(L){return L.scale>1.01?0:Math.max(0,Math.round(L.innerHeight-L.height-L.offsetTop))}function $2(L,C){return!L&&C?"target":"container"}function r3(L,C){switch(L){case"ArrowDown":return{direction:1,unit:"line"};case"ArrowUp":return{direction:-1,unit:"line"};case"PageDown":return{direction:1,unit:"page"};case"PageUp":return{direction:-1,unit:"page"};case" ":return{direction:C?-1:1,unit:"page"};case"End":return{direction:1,unit:"edge"};case"Home":return{direction:-1,unit:"edge"};default:return null}}function t3(L,C){let H=Math.max(0,C.scrollHeight-C.height),V=L.unit==="line"?40:L.unit==="page"?Math.round(C.height*.875):1/0;return Math.min(H,Math.max(0,C.top+L.direction*V))}var i3=L=>/Chrome\/\d/.test(L),b0=/^brightness\(\s*(\d*\.?\d+)\s*(%?)\s*\)$/i,M3=L=>!/^(none)?$/i.test(L.trim());function a3(L,C,H){let V=L.trim(),M=b0.exec(V),e=M?Number(M[1])/(M[2]?100:1):Number.NaN;return{dim:e>=0&&e<=1?Math.round((1-e)*1e4)/1e4:null,flatFrost:H&&M3(V)&&M3(C)}}var k0={"ha-control-slider":!0,"ha-slider":!0,"ha-control-switch":!0,"ha-control-circular-slider":!0,"ha-hs-color-picker":!0,"ha-map":!0,"lu-slider":!0},y0={"":!0,text:!0,search:!0,email:!0,url:!0,tel:!0,password:!0,number:!0},w0={button:!0,a:!0,input:!0,select:!0,textarea:!0,summary:!0};function _0(L){return L.scrollTop>0||L.noDrag||L.editable||L.tag==="textarea"||L.tag==="select"?!0:L.tag==="input"?L.inputType==="range"||y0[L.inputType]===!0:k0[L.tag]===!0||L.tag.endsWith("-lu-slider")}function D2(L,C){let H=!1,V=!1;for(let M of L){if(M.handle)return"handle";M.grab&&(H=!0),(M.noDrag||M.role==="menuitem"||w0[M.tag]===!0)&&(V=!0)}return C?H&&!V?"handle":L.some(_0)?"none":"swipe":"none"}function o3(L){return Math.max(.5,1-L/400)}var a2=class{constructor(){this.distance=0,this.via="handle",this._phase="idle",this._id=-1,this._x=0,this._y=0,this._threshold=h.handleDismiss,this._endedAt=-1/0}get active(){return this._phase!=="idle"}get dragging(){return this._phase==="drag"}begin(C,H,V,M){return M==="none"||this._phase==="drag"?"none":(this._id=C,M==="handle"?(this._engage(V,"handle",h.handleDismiss),"engaged"):(this._phase="candidate",this._x=H,this._y=V,"candidate"))}move(C,H,V){if(this._phase==="idle"||C!==this._id)return"none";if(this._phase==="candidate"){let M=H-this._x,e=V-this._y;return Math.abs(M)<h.slop&&Math.abs(e)<h.slop?"pending":e>=h.slop&&e>Math.abs(M)?(this._engage(V,"swipe",h.anywhereDismiss),"engaged"):(this._phase="idle","none")}return this.distance=Math.max(0,V-this._y),"drag"}end(C,H){if(C!==this._id)return"none";let V=this._phase==="drag";return this._phase="idle",V?((this.via==="swipe"||this.distance>=h.slop)&&(this._endedAt=H),this.distance>=this._threshold?"dismiss":"reset"):"none"}cancel(){let C=this._phase==="drag";return this._phase="idle",C}swallowsClick(C){return C-this._endedAt<=h.clickGuardMs}_engage(C,H,V){this._phase="drag",this._y=C,this._threshold=V,this.via=H,this.distance=0}};function A3(L,C){let H=[];for(let V of L){if(V===C)break;V instanceof Element&&H.push({tag:V.localName,role:V.getAttribute("role")??"",inputType:V instanceof HTMLInputElement?V.type:"",scrollTop:V.scrollTop,handle:V.hasAttribute("data-sheet-handle"),grab:V.hasAttribute("data-sheet-grab"),noDrag:V.hasAttribute("data-no-sheet-drag"),editable:V instanceof HTMLElement&&V.isContentEditable})}return H}var o2=class{constructor(C,H){this._model=new a2,this._panel=null,this._onTouchStart=V=>{let M=this._panel,e=V.changedTouches[0];if(!M||!e)return;if(V.touches.length>1){this._model.cancel()&&this._springBack();return}if(!this._options.enabled())return;let r=D2(A3(V.composedPath(),M),!0);this._model.begin(e.identifier,e.clientX,e.clientY,r)==="engaged"&&this._grab(M)},this._onTouchMove=V=>{let M=this._panel,e=V.changedTouches[0];if(!M||!e||!this._model.active)return;let r=this._model.move(e.identifier,e.clientX,e.clientY);r==="engaged"&&this._grab(M),!(r!=="engaged"&&r!=="drag")&&(V.cancelable&&V.preventDefault(),this._follow(M))},this._onTouchEnd=V=>{let M=V.changedTouches[0];M&&this._release(this._model.end(M.identifier,performance.now()))},this._onTouchCancel=()=>{this._model.cancel()&&this._springBack()},this._onPointerDown=V=>{let M=this._panel;if(!M||V.pointerType==="touch"||V.button!==0||!this._options.enabled())return;let e=D2(A3(V.composedPath(),M),!1);this._model.begin(V.pointerId,V.clientX,V.clientY,e)==="engaged"&&(V.preventDefault(),M.setPointerCapture(V.pointerId),this._grab(M))},this._onPointerMove=V=>{let M=this._panel;!M||V.pointerType==="touch"||this._model.move(V.pointerId,V.clientX,V.clientY)==="drag"&&this._follow(M)},this._onPointerUp=V=>{if(V.pointerType==="touch")return;let M=this._panel;M?.hasPointerCapture(V.pointerId)&&M.releasePointerCapture(V.pointerId),this._release(this._model.end(V.pointerId,performance.now()))},this._onPointerCancel=V=>{V.pointerType!=="touch"&&this._model.cancel()&&this._springBack()},this._onClick=V=>{this._model.swallowsClick(performance.now())&&(V.preventDefault(),V.stopPropagation())},this._host=C,this._options=H,C.addController(this)}hostConnected(){this._sync()}hostUpdated(){this._sync()}hostDisconnected(){this.abort(),this.clear(),this._detach()}abort(){this._model.cancel()}clear(){clearTimeout(this._resetTimer);let C=this._panel?.style;C&&(C.transform="",C.opacity="",C.transition="",C.willChange="")}_sync(){let C=this._options.panel();C!==this._panel&&(this._detach(),C&&this._attach(C))}_attach(C){this._panel=C,C.addEventListener("touchstart",this._onTouchStart,{passive:!0}),C.addEventListener("touchmove",this._onTouchMove,{passive:!1}),C.addEventListener("touchend",this._onTouchEnd),C.addEventListener("touchcancel",this._onTouchCancel),C.addEventListener("pointerdown",this._onPointerDown),C.addEventListener("pointermove",this._onPointerMove),C.addEventListener("pointerup",this._onPointerUp),C.addEventListener("pointercancel",this._onPointerCancel),C.addEventListener("click",this._onClick,!0)}_detach(){let C=this._panel;C&&(C.removeEventListener("touchstart",this._onTouchStart),C.removeEventListener("touchmove",this._onTouchMove),C.removeEventListener("touchend",this._onTouchEnd),C.removeEventListener("touchcancel",this._onTouchCancel),C.removeEventListener("pointerdown",this._onPointerDown),C.removeEventListener("pointermove",this._onPointerMove),C.removeEventListener("pointerup",this._onPointerUp),C.removeEventListener("pointercancel",this._onPointerCancel),C.removeEventListener("click",this._onClick,!0),this._panel=null)}_grab(C){clearTimeout(this._resetTimer),C.style.transition="none",C.style.willChange="transform, opacity"}_follow(C){let H=this._model.distance;C.style.transform=`translate3d(0, ${H}px, 0)`,C.style.opacity=String(o3(H))}_release(C){C==="dismiss"?this._options.onDismiss():C==="reset"&&this._springBack()}_springBack(){let C=this._panel;if(C){if(E5()){this.clear();return}C.style.transition=`transform ${h.resetMs}ms var(--lu-ease), opacity ${h.resetMs}ms var(--lu-ease)`,C.style.transform="translate3d(0, 0, 0)",C.style.opacity="1",this._resetTimer=setTimeout(()=>this.clear(),h.resetMs)}}};var p3=`(max-width: ${O.compact-.02}px)`,T0=`(min-width: ${O.wide}px), (min-width: ${O.compact}px) and (max-height: ${O.short}px)`,P0=120,B0=600,d3=!1,R0='input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], [role="listbox"], [role="combobox"], [role="menu"], [role="radiogroup"]',F0='button, a[href], summary, [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"]';function n3(L,C){if(L.scrollHeight<=L.clientHeight)return!1;let H=getComputedStyle(L).overflowY;return H!=="auto"&&H!=="scroll"?!1:C<0?L.scrollTop>0:L.scrollTop+L.clientHeight<L.scrollHeight-1}var W=class extends c{constructor(){super(),this._opener=null,this._scrimDown=!1,this._scrimUp=!1,this._exitToken=0,this._tracking=!1,this._inset=0,this._viewportFrame=0,this._haIntent="scrim",this._haClosedItself=!1,this._liftedAutofocus=[],this._scroller=null,this._lockedTop=0,this._themeWatch=null,this._onToast=C=>{if(this._lifecycle.phase!=="open")return;let H=this._toastHost;H&&(C.preventDefault(),C.stopPropagation(),H.show(C.detail))},this._onCancel=C=>{C.preventDefault(),this._lifecycle.close("escape")},this._onNativeClose=()=>{this._lifecycle.phase==="open"&&!this._dialog?.open&&this._lifecycle.close("api")},this._onScrimDown=C=>{this._scrimDown=C.target===C.currentTarget,this._scrimUp=!1},this._onScrimUp=C=>{this._scrimUp=C.target===C.currentTarget},this._onScrimClick=C=>{this._scrimDown&&this._scrimUp&&C.target===C.currentTarget&&this._lifecycle.close("scrim"),this._scrimDown=!1,this._scrimUp=!1},this._onWheel=C=>{if(C.ctrlKey||Math.abs(C.deltaX)>Math.abs(C.deltaY))return;let H=C.deltaY<0?-1:1;for(let V of C.composedPath()){if(V===C.currentTarget)break;if(V instanceof HTMLElement&&n3(V,H))return}C.preventDefault()},this._onKeydown=C=>{if(C.defaultPrevented||C.ctrlKey||C.metaKey||C.altKey)return;let H=r3(C.key,C.shiftKey);if(!H)return;let V=C.composedPath(),M=V[0];if(M instanceof Element&&(M.matches(R0)||C.key===" "&&M.matches(F0)))return;for(let r of V){if(r===C.currentTarget)break;if(r instanceof HTMLElement&&n3(r,H.direction))return}C.preventDefault();let e=this.renderRoot.querySelector(".body");e&&e.scrollTo({top:t3(H,{top:e.scrollTop,height:e.clientHeight,scrollHeight:e.scrollHeight})})},this._onPageScroll=()=>{let C=this._scroller;C&&C.top!==this._lockedTop&&C.scrollTo(this._lockedTop)},this._onFooterSlot=C=>{this._hasFooter=C.target.assignedElements({flatten:!0}).length>0},this._onViewport=()=>{this._viewportFrame||(this._viewportFrame=requestAnimationFrame(()=>{this._viewportFrame=0;let C=window.visualViewport,H=this._dialog;if(!C||!H)return;let V=e3({innerHeight:window.innerHeight,height:C.height,offsetTop:C.offsetTop,scale:C.scale});if(V===this._inset)return;let M=V>this._inset;this._inset=V,H.style.setProperty("--lu-keyboard-inset",`${V}px`);let e=t1();M&&R1(e)&&e?.scrollIntoView({block:"nearest",inline:"nearest"})}))},this._noteHaIntent=C=>{C.type==="keydown"?C.key==="Escape"&&(this._haIntent="escape"):C.composedPath().some(H=>H instanceof Element&&H.getAttribute("data-dialog")==="close")&&(this._haIntent="button")},this._onHaOpened=C=>{if(C.target!==C.currentTarget)return;let H=this._liftedAutofocus.length>0||T2(),V=this._liftedAutofocus.length>0?this._liftedAutofocus:Array.from(this.querySelectorAll("[autofocus]"));this._restoreAutofocus(),$2(H,V.length>0)==="target"?V[0]?.focus({preventScroll:!0}):R1(t1())&&t1()?.blur()},this._onHaClosed=C=>{C.target===C.currentTarget&&(this._lifecycle.phase==="open"?(this._haClosedItself=!0,this._lifecycle.close(this._haIntent)):this._lifecycle.phase==="closing"&&(this._exitToken+=1,this._lifecycle.exited()))},this.open=!1,this.heading="",this.subheading="",this.closeLabel="Close",this.layer="sheet",this.history=!0,this.engine="auto",this._engine="native",this._haShown=!1,this._haOpen=!1,this._hasFooter=!1,this._lifecycle=new i2({show:()=>this._present(),exit:C=>this._leave(C),closed:C=>this._finish(C),setOpen:C=>{this.open=C},wantsOpen:()=>this.open},U5),this._swipe=new o2(this,{panel:()=>this.renderRoot.querySelector(".panel"),enabled:()=>this._engine==="native"&&this._lifecycle.phase==="open"&&matchMedia(p3).matches,onDismiss:()=>{this._lifecycle.close("swipe")}})}connectedCallback(){super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this.hasUpdated&&this.open&&this._sync()}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._exitToken+=1,this._lifecycle.dispose(),this._reset()}show(){this.open=!0}close(C="api"){this._lifecycle.close(C)}updated(C){C.has("open")&&this._sync()}_sync(){if(!this.open){this._lifecycle.close("api");return}if(this._lifecycle.phase==="closed"){let C=this._pickEngine();if(C!==this._engine){this._engine=C,this.updateComplete.then(()=>this._sync());return}}this._lifecycle.open({history:this.history,layer:this.layer||"sheet"})}_pickEngine(){if(this.engine==="native")return"native";let C=customElements.get("ha-adaptive-dialog")!==void 0;return this.engine==="ha"&&!C&&!d3&&(d3=!0,console.warn(`lucent-ha: <lu-sheet engine="ha"> needs Home Assistant's <ha-adaptive-dialog>, which this page does not have. Using the native dialog.`)),C?"ha":"native"}get _dialog(){return this.renderRoot.querySelector("dialog")}_present(){this._opener=t1();let C=T2(),H=Array.from(this.querySelectorAll("[autofocus]"));if(C&&this._liftAutofocus(H),this._engine==="ha"){this._haClosedItself=!1,this._haIntent="scrim",this._haShown=!0,this._haOpen=!0,this._lockPage(!0);return}let V=this._dialog;if(!V)throw new Error("lucent-ha: a sheet was opened before it was rendered.");V.removeAttribute("data-leaving"),this._swipe.clear(),this._setLook(V);try{V.showModal()}finally{this._restoreAutofocus()}this.renderRoot.querySelector(".body")?.scrollTo({top:0}),(($2(C,H.length>0)==="target"?H[0]:void 0)??V).focus({preventScroll:!0}),this._trackViewport(!0),this._watchTheme(!0),this._lockPage(!0)}_setLook(C){let H=getComputedStyle(this),V=a3(H.getPropertyValue("--lu-scrim-blur"),H.getPropertyValue("--lu-sheet-blur"),i3(navigator.userAgent));C.toggleAttribute("data-dim",V.dim!==null),V.dim===null?C.style.removeProperty("--_dim"):C.style.setProperty("--_dim",String(V.dim)),C.toggleAttribute("data-flat-frost",V.flatFrost)}_watchTheme(C){if(!C){this._themeWatch?.disconnect(),this._themeWatch=null;return}this._themeWatch||(this._themeWatch=new MutationObserver(()=>{let H=this._dialog;H?.open&&this._setLook(H)}),this._themeWatch.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}_liftAutofocus(C){this._liftedAutofocus=C;for(let H of C)H.removeAttribute("autofocus")}_restoreAutofocus(){for(let C of this._liftedAutofocus)C.setAttribute("autofocus","");this._liftedAutofocus=[]}_leave(C){this._swipe.abort(),this._lockPage(!1);for(let e of this._toastHost?.takeAll()??[])n1(this,e);this._exitToken+=1;let H=this._exitToken,V=()=>{H===this._exitToken&&this._lifecycle.exited()};if(this._engine==="ha"){this._haOpen=!1,this._haClosedItself?queueMicrotask(V):this._exitTimer=setTimeout(V,B0);return}this._dialog?.setAttribute("data-leaving",C==="swipe"?"swipe":"");let M=Array.from(this.renderRoot.querySelectorAll(".scrim, .panel"),e=>e.getAnimations()).flat();this._exitTimer=setTimeout(V,L2.exit+P0),Promise.allSettled(M.map(e=>e.finished)).then(V)}_finish(C){this._reset();let H=this._opener;this._opener=null,H?.isConnected&&H.focus({preventScroll:!0}),this.emit("lu-close",{reason:C})}_reset(){clearTimeout(this._exitTimer),this._restoreAutofocus(),this._lockPage(!1),this._trackViewport(!1),this._watchTheme(!1),this._haShown=!1,this._haOpen=!1;let C=this._dialog;C&&(C.close(),C.removeAttribute("data-leaving")),this._swipe.clear()}get _toastHost(){return this.renderRoot.querySelector(".toasts")}_lockPage(C){if(C!==(this._scroller!==null)){if(C){let H=L3(this);this._scroller=H,this._lockedTop=H.top,H.target.addEventListener("scroll",this._onPageScroll,{passive:!0});return}this._scroller?.target.removeEventListener("scroll",this._onPageScroll),this._scroller=null}}_trackViewport(C){let H=window.visualViewport;if(!(!H||C===this._tracking)){if(this._tracking=C,C){H.addEventListener("resize",this._onViewport),H.addEventListener("scroll",this._onViewport),this._onViewport();return}H.removeEventListener("resize",this._onViewport),H.removeEventListener("scroll",this._onViewport),cancelAnimationFrame(this._viewportFrame),this._viewportFrame=0,this._inset=0,this._dialog?.style.removeProperty("--lu-keyboard-inset")}}_renderToasts(){return K`<${this.luTag("toast")} class="toasts"></${this.luTag("toast")}>`}_renderHa(){return K`<ha-adaptive-dialog .open=${this._haOpen} header-title=${this.heading} header-subtitle=${E2(this.subheading||void 0)}
      @opened=${this._onHaOpened} @closed=${this._onHaClosed} @keydown=${{handleEvent:this._noteHaIntent,capture:!0}} @click=${{handleEvent:this._noteHaIntent,capture:!0}}>
      <slot name="actions" slot="headerActionItems"></slot>
      <slot></slot>
      <slot name="footer" slot="footer"></slot>
      ${this._renderToasts()}
    </ha-adaptive-dialog>`}_renderNative(){return K`<dialog tabindex="-1" aria-modal="true" aria-labelledby=${E2(this.heading?"title":void 0)}
      @cancel=${this._onCancel} @close=${this._onNativeClose} @wheel=${this._onWheel} @keydown=${this._onKeydown}>
      <div class="dim" aria-hidden="true"></div>
      <div class="scrim" @pointerdown=${this._onScrimDown} @pointerup=${this._onScrimUp} @click=${this._onScrimClick}>
        <section class="panel${this._hasFooter?" has-footer":""}">
          <div class="grab" data-sheet-grab>
            <div class="handle" data-sheet-handle aria-hidden="true"></div>
            <header class="head">
              <div class="titles">
                ${this.heading?K`<h2 id="title">${this.heading}</h2>`:a}
                ${this.subheading?K`<p class="sub">${this.subheading}</p>`:a}
              </div>
              <div class="actions"><slot name="actions"></slot></div>
              <button class="icon-button close" type="button" aria-label=${this.closeLabel} @click=${()=>this._lifecycle.close("button")}>${k(e2)}</button>
            </header>
          </div>
          <div class="body"><slot></slot></div>
          <footer class="footer"><slot name="footer" @slotchange=${this._onFooterSlot}></slot></footer>
        </section>
      </div>
      ${this._renderToasts()}
    </dialog>`}render(){return this._engine==="ha"?this._haShown?this._renderHa():a:this._renderNative()}};W.luName="sheet";W.luDeps=[N];W.properties={open:{type:Boolean,reflect:!0},heading:{type:String},subheading:{type:String},closeLabel:{type:String,attribute:"close-label"},layer:{type:String},history:{converter:{fromAttribute:L=>L!=="false"}},engine:{type:String},_engine:{state:!0},_haShown:{state:!0},_haOpen:{state:!0},_hasFooter:{state:!0}};W.styles=[_,z,l`
      :host { display: contents; }
      h2, p { margin: 0; }
      .toasts { --lu-bottom-bar: 0px; }

      /* The dialog covers the whole screen and draws nothing itself; the scrim and the panel are inside. */
      dialog { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; overflow: hidden; border: 0; color: var(--lu-ink); background: transparent; font-family: var(--lu-font); }
      dialog::backdrop { background: transparent; }
      dialog:focus { outline: none; }
      dialog[tabindex]:focus-visible { box-shadow: none !important; }
      dialog[data-leaving] { pointer-events: none; }

      /* Centred dialog (680-899 px wide, taller than 500 px). The other two placements override below. */
      .scrim {
        position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
        padding: var(--lu-space-6) var(--lu-space-6) calc(var(--lu-space-6) + var(--lu-keyboard-inset, 0px));
        touch-action: none; background: var(--lu-scrim); backdrop-filter: var(--lu-scrim-blur);
        animation: scrim-in var(--lu-motion-layer) var(--lu-ease) both;
      }
      .panel {
        --_x: 0px; --_y: var(--lu-travel-layer); --_pad-bottom: 0px;
        position: relative; display: flex; flex-direction: column; width: min(100%, 640px); max-height: min(var(--lu-sheet-max, 90dvh), 820px); overflow: hidden;
        border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-sheet); color: var(--lu-ink); background: var(--lu-sheet);
        backdrop-filter: var(--lu-sheet-blur);
        box-shadow: var(--lu-highlight-rest), var(--lu-shadow-rest); animation: panel-in var(--lu-motion-layer) var(--lu-ease) both;
      }

      /* The theme's dialog filters, drawn without a filter where that gives the same picture (see dialogLook in sheet-model.ts).
         A scrim that only darkens (Home Assistant's brightness(68%)) is a black layer of its own, a sibling in front of the page and
         behind the scrim, with the scrim's motion. A panel blur that only ever sees the scrim is the scrim's colour painted
         under the panel's own. Both avoid a backdrop filter that the compositor redoes over the whole screen or panel in every
         frame that changes anything inside the sheet. */
      .dim { display: none; position: absolute; inset: 0; pointer-events: none; background: rgb(0 0 0 / var(--_dim, 0)); animation: scrim-in var(--lu-motion-layer) var(--lu-ease) both; }
      dialog[data-dim] .dim { display: block; }
      dialog[data-dim] .scrim { backdrop-filter: none; }
      dialog[data-flat-frost] .panel { background: linear-gradient(var(--lu-sheet), var(--lu-sheet)), var(--lu-scrim); backdrop-filter: none; }

      .grab { flex: none; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
      .handle { display: none; place-items: center; height: var(--lu-space-7); cursor: grab; }
      .handle::after { content: ""; width: var(--lu-space-8); height: var(--lu-space-1); border-radius: var(--lu-radius-pill); background: var(--lu-edge-raised); }
      .head { display: flex; align-items: flex-start; gap: var(--lu-space-2); padding: var(--lu-space-3) var(--lu-space-2) var(--lu-space-2) var(--lu-space-5); }
      .titles { flex: 1 1 auto; min-width: 0; padding-top: calc((var(--lu-target) - var(--lu-type-title) * 1.25) / 2); }
      h2 { font-size: var(--lu-type-title); font-weight: 600; letter-spacing: -0.012em; line-height: 1.25; overflow-wrap: anywhere; }
      .sub { margin-top: var(--lu-space-1); color: var(--lu-ink-2); font-size: var(--lu-type-label); }
      .actions { display: flex; flex: none; align-items: center; min-height: var(--lu-target); }
      .close { flex: none; }
      .body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 var(--lu-space-5) calc(var(--lu-space-5) + var(--_pad-bottom)); }
      .has-footer .body { padding-bottom: var(--lu-space-5); }
      .footer { flex: none; padding: var(--lu-space-3) var(--lu-space-5) calc(var(--lu-space-4) + var(--_pad-bottom)); border-top: 1px solid var(--lu-edge); }
      .panel:not(.has-footer) .footer { display: none; }

      /* Bottom sheet (phones): full width, rounded on top, a handle to drag. */
      @media ${C1(p3)} {
        .scrim { align-items: flex-end; padding: 0 0 var(--lu-keyboard-inset, 0px); }
        .panel { --_pad-bottom: var(--lu-safe-bottom, 0px); width: 100%; max-height: min(var(--lu-sheet-max, 90dvh), 100%); padding-inline: var(--lu-safe-left, 0px) var(--lu-safe-right, 0px); border-bottom-width: 0; border-radius: var(--lu-radius-sheet) var(--lu-radius-sheet) 0 0; }
        .handle { display: grid; }
        .head { padding-top: 0; }
      }

      /* Side pane (wide and short screens): full height, against the screen edge, rounded on the inner side. */
      @media ${C1(T0)} {
        .scrim { align-items: stretch; justify-content: flex-end; padding: 0 0 var(--lu-keyboard-inset, 0px); }
        .panel {
          --_x: var(--lu-travel-drawer); --_y: 0px; --_pad-bottom: var(--lu-safe-bottom, 0px);
          width: min(520px, 42vw); max-height: none; padding-top: var(--lu-safe-top, 0px); padding-inline-end: var(--lu-safe-right, 0px); border-inline-end-width: 0;
          border-start-end-radius: 0; border-end-end-radius: 0;
        }
      }

      @keyframes scrim-in { from { opacity: 0; } }
      @keyframes scrim-out { to { opacity: 0; } }
      @keyframes panel-in { from { opacity: 0; transform: translate(var(--_x), var(--_y)); } }
      @keyframes panel-out { to { opacity: 0; transform: translate(var(--_x), var(--_y)); } }
      @keyframes panel-swipe-out { to { opacity: 0; transform: translate3d(0, 100%, 0); } }
      dialog[data-leaving] .scrim, dialog[data-leaving] .dim { animation: scrim-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      dialog[data-leaving] .panel { animation: panel-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      /* A swipe carries on downward from where the finger let go. */
      dialog[data-leaving="swipe"] .scrim, dialog[data-leaving="swipe"] .dim { animation-duration: ${C1(`${h.dismissMs}ms`)}; }
      dialog[data-leaving="swipe"] .panel { animation: panel-swipe-out ${C1(`${h.dismissMs}ms`)} var(--lu-ease-exit) both; }
      @media (prefers-reduced-motion: reduce) {
        dialog[data-leaving="swipe"] .panel { animation: panel-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      }
    `];var N2="M15,13H16.5V15.82L18.94,17.23L18.19,18.53L15,16.69V13M19,8H5V19H9.67C9.24,18.09 9,17.07 9,16A7,7 0 0,1 16,9C17.07,9 18.09,9.24 19,9.67V8M5,21C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3H6V1H8V3H16V1H18V3H19A2,2 0 0,1 21,5V11.1C22.24,12.36 23,14.09 23,16A7,7 0 0,1 16,23C14.09,23 12.36,22.24 11.1,21H5M16,11.15A4.85,4.85 0 0,0 11.15,16C11.15,18.68 13.32,20.85 16,20.85A4.85,4.85 0 0,0 20.85,16C20.85,13.32 18.68,11.15 16,11.15Z";var A2="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z";var l3="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z";var I2="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z";var p1="M7,2V13H10V22L17,10H13L17,2H7Z";var $1="M8.5 4.5L5.4 9.5L8.5 14.7L5.2 20.5L3.4 19.6L6.1 14.7L3 9.5L6.7 3.6L8.5 4.5M14.7 4.4L11.6 9.5L14.7 14.5L11.4 20.3L9.6 19.4L12.3 14.5L9.2 9.5L12.9 3.5L14.7 4.4M21 4.4L17.9 9.5L21 14.5L17.7 20.3L15.9 19.4L18.6 14.5L15.5 9.5L19.2 3.5L21 4.4";var d2="M19,13H5V11H19V13Z";var n2="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";var l1="M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13";var W2="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z";var m3="M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z";var U2="M17.41 12.17L14.24 9L12.83 10.41L17.41 15L22 10.41L20.58 9M10 13V5C10 3.34 8.66 2 7 2S4 3.34 4 5V13C1.79 14.66 1.34 17.79 3 20S7.79 22.66 10 21 12.66 16.21 11 14C10.72 13.62 10.38 13.28 10 13M7 4C7.55 4 8 4.45 8 5V8H6V5C6 4.45 6.45 4 7 4Z";var G2="M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z";var m1="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z";var i1="M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z";var $0={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg","-":"g"," ":""},D0={a:[1.3,0,4.4,1.5],g:[1.3,5.75,4.4,1.5],d:[1.3,11.5,4.4,1.5],f:[0,1.1,1.5,5],b:[5.5,1.1,1.5,5],e:[0,6.9,1.5,5],c:[5.5,6.9,1.5,5]};function Q2(L,C,H,V,M,e=3){let r=L.padStart(C," ").slice(-C).split("");return u`<g transform="translate(${H} ${V}) scale(${M})">${r.map((t,i)=>{let o=$0[t]??"";return u`<g transform="translate(${i*(7+e)} 0)">${Object.entries(D0).map(([A,[n,p,s,m]])=>u`<rect class=${o.includes(A)?"led on":"led"} x=${n} y=${p} width=${s} height=${m} rx=".75"></rect>`)}</g>`})}</g>`}var S3=54,h3=52,f3=38/150,g3=82/150,z2=196,a1=150,s3=`matrix(1 0 ${-f3} ${g3} ${S3} ${h3})`,K2=18,v3=1.5,G=(L,C)=>[S3+L-C*f3,h3+C*g3],f=L=>(Math.round(L*100)/100).toString();function D1(L,C,H=0,V=0){let M=[];return L.forEach((e,r)=>{let t=L[(r+L.length-1)%L.length],i=L[(r+1)%L.length],o=(p,s)=>{let m=Math.hypot(s[0]-p[0],s[1]-p[1]),T=Math.min(C,m/2)/m;return[p[0]+(s[0]-p[0])*T+H,p[1]+(s[1]-p[1])*T+V]},A=o(e,t),n=o(e,i);M.push(`${r?"L":"M"}${f(A[0])} ${f(A[1])}Q${f(e[0]+H)} ${f(e[1]+V)} ${f(n[0])} ${f(n[1])}`)}),`${M.join("")}Z`}var N1=L=>[G(L,L),G(z2-L,L),G(z2-L,a1-L),G(L,a1-L)],U=D1(N1(0),13),x3=D1(N1(8),8),N0=Array.from({length:Math.round(K2/v3)+1},(L,C)=>D1(N1(0),13,0,C*v3)),u3=D1(N1(0),13,0,K2),O3=[],b3=[];for(let L=15;L<360;L+=30){let[C,H]=G(L,0),[V,M]=G(L-a1,a1);O3.push(`M${f(C)} ${f(H)}L${f(V)} ${f(M)}`)}for(let L=-135;L<200;L+=30){let[C,H]=G(L,0),[V,M]=G(L+a1,a1);b3.push(`M${f(C)} ${f(H)}L${f(V)} ${f(M)}`)}var c3=[...O3,...b3].join(""),k3=[];for(let L=-6;L<=14;L++)for(let C=-6;C<=14;C++){let H=15+15*(L+C),V=15*(L-C);H>10&&H<z2-10&&V>10&&V<a1-10&&k3.push(G(H,V))}var Z3="M24 30H172A13.5 13.5 0 0 1 172 57H24A13.5 13.5 0 0 0 24 84H172A13.5 13.5 0 0 1 172 111H24",I0=[[84,94],[118,84],[152,96],[186,86],[216,98]];function y3(L){let{mode:C,energy:H,tempText:V,timeText:M,uid:e}=L,r=A=>`cm-${e}-${A}`,t=A=>`url(#${r(A)})`,i=C==="heat"||C==="fast"||C==="sleep",o=!i;return d`<svg class=${`art-svg m-${C}${i?" live":""}`} viewBox="0 0 330 200" role="presentation" focusable="false" preserveAspectRatio="xMidYMid meet" style=${`--e:${H.toFixed(3)}`}>
    <defs>
      <radialGradient id=${r("ground")} cx="50%" cy="50%" r="50%"><stop class="s-shade a" offset="0"></stop><stop class="s-shade b" offset="1"></stop></radialGradient>
      <radialGradient id=${r("warm")} cx="50%" cy="52%" r="62%"><stop class="s-ember" offset="0" stop-opacity=".95"></stop><stop class="s-ember" offset=".6" stop-opacity=".42"></stop><stop class="s-ember" offset="1" stop-opacity=".1"></stop></radialGradient>
      <radialGradient id=${r("halo")} cx="50%" cy="50%" r="50%"><stop class="s-ember" offset="0" stop-opacity=".5"></stop><stop class="s-ember" offset=".55" stop-opacity=".16"></stop><stop class="s-ember" offset="1" stop-opacity="0"></stop></radialGradient>
      <radialGradient id=${r("puff")} cx="50%" cy="50%" r="50%"><stop class="s-puff-hi" offset="0"></stop><stop class="s-puff-hi mid" offset=".62"></stop><stop class="s-puff-lo" offset="1"></stop></radialGradient>
      <linearGradient id=${r("sheen")} x1="0" y1="0" x2="0" y2="1"><stop class="s-sheen-a" offset="0"></stop><stop class="s-sheen-b" offset="1"></stop></linearGradient>
      <linearGradient id=${r("wallshade")} gradientUnits="userSpaceOnUse" x1="0" y1="134" x2="0" y2="154"><stop class="s-wall-a" offset="0"></stop><stop class="s-wall-b" offset="1"></stop></linearGradient>
      <linearGradient id=${r("body")} x1="0" y1="0" x2="1" y2="1"><stop class="s-body-a" offset="0"></stop><stop class="s-body-b" offset="1"></stop></linearGradient>
      <linearGradient id=${r("fade")} gradientUnits="userSpaceOnUse" x1="0" y1="74" x2="0" y2="30"><stop offset="0" stop-color="#fff"></stop><stop offset="1" stop-color="#fff" stop-opacity="0"></stop></linearGradient>
      <mask id=${r("mains")} maskUnits="userSpaceOnUse" x="270" y="20" width="60" height="60"><rect x="270" y="20" width="60" height="60" fill=${t("fade")}></rect></mask>
      <pattern id=${r("puffs")} width="30" height="30" patternUnits="userSpaceOnUse" patternTransform=${s3}>
        ${[[15,15],[0,0],[30,0],[0,30],[30,30]].map(([A,n])=>u`<circle cx=${A} cy=${n} r="15" fill=${t("puff")}></circle>`)}
      </pattern>
      <clipPath id=${r("top")}><path d=${U}></path></clipPath>
      <clipPath id=${r("inset")}><path d=${x3}></path></clipPath>
      <clipPath id=${r("wall")}>${N0.map(A=>u`<path d=${A}></path>`)}</clipPath>
    </defs>

    <ellipse class="ground" cx="148" cy="152" rx="152" ry="17" fill=${t("ground")}></ellipse>
    <ellipse class="ground" cx="291" cy="168" rx="40" ry="7" fill=${t("ground")}></ellipse>
    <ellipse class="halo" cx="140" cy="100" rx="170" ry="92" fill=${t("halo")}></ellipse>

    <g class="pad">
      <path class="pipe-base" d=${u3}></path>
      <g clip-path=${t("wall")}>
        <rect class="wall" x="0" y="40" width="270" height="130"></rect>
        <rect x="0" y="40" width="270" height="130" fill=${t("wallshade")}></rect>
        <path class="wall-seam" d=${D1(N1(0),13,0,K2*.5)}></path>
      </g>
      <path class="contact" d=${u3}></path>

      <path class="top" d=${U}></path>
      <g clip-path=${t("top")}>
        <path d=${U} fill=${t("puffs")}></path>
        <path d=${U} fill=${t("sheen")}></path>
        <path class="edge-shade" d=${U}></path>
        <path class="warm" d=${U} fill=${t("warm")}></path>
        <g class="element" transform=${s3}><path class="wire wide" d=${Z3}></path><path class="wire" d=${Z3}></path></g>
      </g>
      <g clip-path=${t("inset")}>
        <path class="seam-hi" transform="translate(.5 1.1)" d=${c3}></path>
        <path class="seam" d=${c3}></path>
        ${k3.map(([A,n])=>u`<circle class="tuft" cx=${f(A)} cy=${f(n)} r="1.5"></circle>`)}
      </g>
      <path class="stitch" d=${x3}></path>
      <path class="pipe" d=${U}></path>
      <path class="pipe-hi" d=${U}></path>
      <path class="rim-heat" d=${U}></path>
    </g>

    <g class="heat" aria-hidden="true">
      ${I0.map(([A,n],p)=>u`<g transform=${`translate(${A} ${n})`}><path class=${`wisp w${p}`} d="M0 0c7-8-7-16 0-24s-7-16 0-24"></path></g>`)}
    </g>

    <g class="cords">
      <g mask=${t("mains")}>
        <path class="cord" d="M292 78C292 62 304 54 304 30"></path>
        <path class="cord-hi" d="M292 78C292 62 304 54 304 30"></path>
      </g>
      <path class="cord-shadow" d="M224 121C240 123 246 143 244 159S252 181 266 180S278 179 278 173"></path>
      <path class="cord" d="M224 118C240 120 246 140 244 156S252 178 266 177S278 176 278 170"></path>
      <path class="cord-hi" d="M224 118C240 120 246 140 244 156S252 178 266 177S278 176 278 170"></path>
      <rect class="grommet" x="219.5" y="112.5" width="9" height="11" rx="3.5"></rect>
    </g>

    <g class="controller">
      <rect class="strain" x="271" y="158" width="14" height="14" rx="4.5"></rect>
      ${Array.from({length:7},(A,n)=>u`<rect class="side" x=${262+(6-n)} y=${74-(6-n)*.8} width="56" height="92" rx="13"></rect>`)}
      <rect class="face" x="262" y="74" width="56" height="92" rx="13" fill=${t("body")}></rect>
      <path class="face-hi" d="M263 86V88Q263 75 276 75H304Q317 75 317 88"></path>
      <rect class="glass" x="268" y="82" width="44" height="36" rx="6"></rect>
      <path class="glare" d="M269 100L297 82H304L276 118H274Q269 118 269 113Z"></path>
      <g class=${`digits${i?" on":""}`}>
        ${Q2(V,3,275.8,87,1.05)}
        ${Q2(M,2,296.8,106,.6)}
        <circle class=${`lamp${i?" on":""}`} cx="274" cy="110" r="2"></circle>
        <g transform="translate(284.5 111.4)">
          <path class=${`wifi${i?" on":""}`} d="M-4.4 -2a6.2 6.2 0 0 1 8.8 0M-2.4 .2a3.4 3.4 0 0 1 4.8 0" fill="none"></path>
          <circle class=${`wifi-dot${i?" on":""}`} cx="0" cy="2.4" r=".9"></circle>
        </g>
      </g>
      <circle class="key" cx="276" cy="134" r="7.5"></circle>
      <circle class="key" cx="304" cy="134" r="7.5"></circle>
      <path class=${`key-glyph${C==="sleep"?" on":""}`} transform="translate(271 129) scale(.42)" d=${m1}></path>
      <path class=${`key-glyph${C==="fast"?" on":""}`} transform="translate(299 129) scale(.42)" d=${p1}></path>
      <rect class="key" x="267" y="148" width="12" height="10" rx="4.5"></rect>
      <rect class="key" x="301" y="148" width="12" height="10" rx="4.5"></rect>
      <path class="key-mark" d="M270.5 153h5M304.5 153h5M307 150.5v5"></path>
      <circle class="key" cx="290" cy="153" r="7.5"></circle>
      <path class=${`key-glyph${o?"":" on"}`} transform="translate(284.5 147.5) scale(.46)" d=${l1}></path>
    </g>

    ${C==="offline"?u`<g class="offline-badge"><circle cx="134" cy="100" r="30"></circle><path transform="translate(114.8 80.8) scale(1.6)" d=${i1}></path></g>`:null}
  </svg>`}var w3=l`
  .art-svg {
    --art-top: #766d65;
    --art-top-hi: #9b9084;
    --art-wall: #4b4540;
    --art-pipe: #3a3532;
    --art-pipe-hi: #b3a79b;
    --art-seam: #2c2724;
    --art-seam-hi: #b2a699;
    --art-body-a: #34363c;
    --art-body-b: #101113;
    --art-side: #0a0b0c;
    --art-glass: #050607;
    --art-key: #2a2c31;
    --art-key-edge: #41444b;
    --art-cord: color-mix(in srgb, #1b1c1f 82%, var(--lu-ink));
    --art-cord-hi: color-mix(in srgb, #5a5e66 65%, var(--lu-ink));
    --art-dim: #8e929a;
    --art-ember: var(--catmat-ember, #ff8100);
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }
  .art-svg .s-shade { stop-color: var(--lu-shade, #000); }
  .art-svg .s-shade.a { stop-opacity: .5; }
  .art-svg .s-shade.b { stop-opacity: 0; }
  .art-svg .s-ember { stop-color: var(--art-ember); }
  .art-svg .s-puff-hi { stop-color: #fff; stop-opacity: .2; }
  .art-svg .s-puff-hi.mid { stop-opacity: 0; }
  .art-svg .s-puff-lo { stop-color: #000; stop-opacity: .24; }
  .art-svg .s-sheen-a { stop-color: #fff; stop-opacity: .14; }
  .art-svg .s-sheen-b { stop-color: #000; stop-opacity: .14; }
  .art-svg .s-wall-a { stop-color: #000; stop-opacity: 0; }
  .art-svg .s-wall-b { stop-color: #000; stop-opacity: .42; }
  .art-svg .s-body-a { stop-color: var(--art-body-a); }
  .art-svg .s-body-b { stop-color: var(--art-body-b); }

  .art-svg .ground { opacity: .8; }
  .art-svg .halo { opacity: 0; transition: opacity 700ms var(--lu-ease, ease); }
  .art-svg.live .halo { opacity: calc(var(--e, 0) * .6); }

  .art-svg .pipe-base { fill: var(--art-pipe); stroke: var(--art-pipe); stroke-width: 4; stroke-linejoin: round; }
  .art-svg .wall { fill: var(--art-wall); }
  .art-svg .wall-seam { fill: none; stroke: var(--art-seam); stroke-width: 1.1; stroke-dasharray: 2.2 2; opacity: .75; }
  .art-svg .contact { fill: none; stroke: color-mix(in srgb, var(--lu-ink, #fff) 24%, transparent); stroke-width: 1; }
  .art-svg .top { fill: var(--art-top); }
  .art-svg .edge-shade { fill: none; stroke: #000; stroke-width: 16; opacity: .16; stroke-linejoin: round; }
  .art-svg .warm { opacity: 0; transition: opacity 700ms var(--lu-ease, ease); }
  .art-svg.live .warm { opacity: calc(var(--e, 0) * .5); }
  .art-svg.m-sleep.live .warm { opacity: calc(var(--e, 0) * .36); }
  .art-svg .wire { fill: none; stroke: var(--art-ember); stroke-width: 5; stroke-linecap: round; opacity: 0; transition: opacity 700ms var(--lu-ease, ease); }
  .art-svg .wire.wide { stroke-width: 15; }
  .art-svg.live .wire { opacity: calc(var(--e, 0) * .34); }
  .art-svg.live .wire.wide { opacity: calc(var(--e, 0) * .13); }
  .art-svg .seam { fill: none; stroke: var(--art-seam); stroke-width: 1.3; stroke-linecap: round; opacity: .85; }
  .art-svg .seam-hi { fill: none; stroke: var(--art-seam-hi); stroke-width: 1; stroke-linecap: round; opacity: .3; }
  .art-svg .tuft { fill: var(--art-seam); opacity: .9; }
  .art-svg .stitch { fill: none; stroke: var(--art-seam-hi); stroke-width: 1; stroke-dasharray: 2.4 2.2; stroke-linecap: round; opacity: .55; }
  .art-svg .pipe { fill: none; stroke: var(--art-pipe); stroke-width: 4.4; stroke-linejoin: round; }
  .art-svg .pipe-hi { fill: none; stroke: var(--art-pipe-hi); stroke-width: 1.1; stroke-linejoin: round; opacity: .5; transform: translate(0 -1px); }
  .art-svg .rim-heat { fill: none; stroke: var(--art-ember); stroke-width: 1.6; stroke-linejoin: round; opacity: 0; transition: opacity 500ms var(--lu-ease, ease); }
  .art-svg.m-fast.live .rim-heat { opacity: calc(var(--e, 0) * .7); }

  .art-svg .wisp { fill: none; stroke: var(--art-ember); stroke-width: 2.2; stroke-linecap: round; opacity: 0; }
  .art-svg.m-fast .wisp { stroke-width: 2.6; }
  .art-svg.m-sleep .wisp { stroke-width: 1.9; }
  .art-svg:not(.m-fast) .wisp.w3, .art-svg:not(.m-fast) .wisp.w4 { display: none; }
  .art-svg.m-sleep .wisp.w1 { display: none; }

  .art-svg .cord, .art-svg .cord-hi, .art-svg .cord-shadow { fill: none; stroke-linecap: round; }
  .art-svg .cord { stroke: var(--art-cord); stroke-width: 4.6; }
  .art-svg .cord-hi { stroke: var(--art-cord-hi); stroke-width: 1; opacity: .7; transform: translate(-.9px, -1px); }
  .art-svg .cord-shadow { stroke: var(--lu-shade, #000); stroke-width: 4.4; opacity: .22; }
  .art-svg .grommet { fill: var(--art-cord); stroke: var(--art-cord-hi); stroke-width: .7; }

  .art-svg .strain { fill: var(--art-cord); stroke: var(--art-key-edge); stroke-width: .8; }
  .art-svg .side { fill: var(--art-side); stroke: var(--art-side); stroke-width: 1; }
  .art-svg .face { stroke: var(--art-key-edge); stroke-width: .9; }
  .art-svg .face-hi { fill: none; stroke: #fff; stroke-width: 1; stroke-linecap: round; opacity: .22; }
  .art-svg .glass { fill: var(--art-glass); stroke: #000; stroke-width: 1; }
  .art-svg .glare { fill: #fff; opacity: .05; }
  .art-svg .key { fill: var(--art-key); stroke: var(--art-key-edge); stroke-width: .8; }
  .art-svg .key-glyph { fill: var(--art-dim); }
  .art-svg .key-glyph.on { fill: var(--art-ember); }
  .art-svg .key-mark { fill: none; stroke: var(--art-dim); stroke-width: 1.3; stroke-linecap: round; }
  .art-svg .led { fill: var(--art-ember); opacity: .12; }
  .art-svg .led.on { opacity: 1; }
  .art-svg .digits.on { filter: drop-shadow(0 0 1.6px color-mix(in srgb, var(--art-ember) 70%, transparent)); }
  .art-svg .lamp { fill: #3c3f44; }
  .art-svg .lamp.on { fill: var(--art-ember); }
  .art-svg .wifi { stroke: #585c64; stroke-width: 1.1; stroke-linecap: round; }
  .art-svg .wifi.on { stroke: var(--art-ember); }
  .art-svg .wifi-dot { fill: #585c64; }
  .art-svg .wifi-dot.on { fill: var(--art-ember); }

  .art-svg .offline-badge circle { fill: var(--lu-canvas, #fff); stroke: var(--lu-edge-raised, currentColor); stroke-width: 1; }
  .art-svg .offline-badge path { fill: var(--lu-ink-2, currentColor); }
  .art-svg.m-offline .pad, .art-svg.m-offline .cords, .art-svg.m-offline .controller { filter: grayscale(1); opacity: .55; }

  @keyframes catmat-rise {
    0% { opacity: 0; transform: translate(0, 10px); }
    22% { opacity: .86; }
    60% { opacity: .54; transform: translate(3px, -14px); }
    100% { opacity: 0; transform: translate(-2px, -38px); }
  }
  @keyframes catmat-breathe {
    0%, 100% { opacity: calc(var(--e, 0) * .5); }
    50% { opacity: calc(var(--e, 0) * .68); }
  }
  @keyframes catmat-wire {
    0%, 100% { opacity: calc(var(--e, 0) * .26); }
    50% { opacity: calc(var(--e, 0) * .44); }
  }
  @media (prefers-reduced-motion: no-preference) {
  .card[data-heating] .art-svg .wisp { animation: catmat-rise 4.4s var(--lu-ease, ease-out) infinite; }
  .card[data-heating] .art-svg .wisp.w1 { animation-delay: -1.2s; }
  .card[data-heating] .art-svg .wisp.w2 { animation-delay: -2.5s; }
  .card[data-heating] .art-svg .wisp.w3 { animation-delay: -3.3s; }
  .card[data-heating] .art-svg .wisp.w4 { animation-delay: -.5s; }
  .card[data-heating] .art-svg.m-fast .wisp { animation-duration: 2.3s; }
  .card[data-heating] .art-svg.m-sleep .wisp { animation-duration: 9s; }
  .card[data-heating] .art-svg.live .warm { animation: catmat-breathe 5s ease-in-out infinite; }
  .card[data-heating] .art-svg.m-fast.live .warm { animation-duration: 2.6s; }
  .card[data-heating] .art-svg.m-sleep.live .warm { animation-duration: 10s; }
  .card[data-heating] .art-svg.live .wire { animation: catmat-wire 5s ease-in-out infinite; }
  .card[data-heating] .art-svg.m-fast.live .wire { animation-duration: 2.6s; }
  .card[data-heating] .art-svg.m-sleep.live .wire { animation-duration: 10s; }
    .card[data-paused] .art-svg.live :is(.wisp, .warm, .wire) { animation-play-state: paused; }
  }
  @media (prefers-reduced-motion: reduce) {
    .art-svg :is(.halo, .warm, .wire) { transition: none; }
    .card[data-heating] .art-svg .wisp { opacity: .28; }
  }
`;var T3=["fast_heat","sleep_mode","timer","timer_remaining","schedule","schedule_start","schedule_duration","schedule_repeat","sleep_stage_1","sleep_stage_2","sleep_stage_3","sleep_stage_4","display_unit","connected","controls_ready","refresh"];function P3(L,C){let H=L.entities,V=H?.[C]?.device_id;if(!H||!V)return;let M={};for(let[e,r]of Object.entries(H)){if(!r||r.device_id!==V||!r.translation_key)continue;let t=T3.includes(r.translation_key)?r.translation_key:void 0;t&&(M[t]=e)}return{climate:C,deviceId:V,entities:M}}function B3(L){return Object.values(L.entities??{}).filter(C=>!!C&&C.platform==="catmat"&&C.translation_key==="mat"&&C.entity_id.startsWith("climate.")).map(C=>C.entity_id).sort()}function s1(L){return L.config?.unit_system?.temperature==="\xB0F"?"\xB0F":"\xB0C"}function y(L,C){return C==="\xB0F"?Math.round(L*9/5+32):L}function _3(L,C){return Math.round(C==="\xB0F"?(L-32)*5/9:L)}function W0(L,C){return Math.round(C==="\xB0F"?(L-32)*5/9:L)}function v1(L,C=55){return Math.min(C,Math.max(27,Math.round(L)))}function R3(L){return(v1(L)-27)/28}function F3(L,C){return L==null?"\u2013":`${y(L,C)}${C}`}function E3(L){let C=Math.max(0,Math.round(L)),H=Math.floor(C/60),V=C%60;return H===0?`${V} min`:V===0?`${H} h`:`${H} h ${V} min`}var U0=new Set(["unavailable","unknown",""]);function I1(L){if(L==null||L==="")return null;let C=Number(L);return Number.isFinite(C)?C:null}function $3(L,C){let H=L.states,V=s1(L),M=H[C.climate],e=x=>{let v=C.entities[x],g=v?H[v]:void 0;return g&&!U0.has(g.state)?g:void 0},r=Object.fromEntries(T3.map(x=>[x,!!C.entities[x]])),t=C.entities.connected?H[C.entities.connected]:void 0,i=!!M&&M.state!=="unavailable"&&!(t&&t.state!=="on"),o={online:!1,controlsReady:null,power:null,heating:null,targetC:null,measuredC:null,fast:null,sleep:null,timerH:null,remainingMin:null,schedule:null,scheduleStart:null,scheduleDuration:null,scheduleRepeat:null,stages:[null,null,null,null],displayUnit:null,has:r};if(!i||!M)return o;let A=M.attributes,n=I1(A.temperature),p=I1(A.current_temperature),s=x=>{let v=e(x);return v?v.state==="on":null},m=x=>{let v=I1(e(x)?.state);return v===null?null:Math.round(v)},T=["sleep_stage_1","sleep_stage_2","sleep_stage_3","sleep_stage_4"].map(x=>{let v=e(x),g=v?I1(v.state):null;return g===null?null:W0(g,v?.attributes.unit_of_measurement)}),E=e("schedule_repeat")?.state,P=e("display_unit")?.state,w=e("schedule_start")?.state,Z=I1(e("timer_remaining")?.state);return{online:!0,controlsReady:s("controls_ready"),power:M.state==="heat"?!0:M.state==="off"?!1:null,heating:A.hvac_action==="heating"?!0:A.hvac_action==="off"||A.hvac_action==="idle"?!1:null,targetC:n===null?null:v1(_3(n,V)),measuredC:p===null?null:_3(p,V),fast:s("fast_heat"),sleep:s("sleep_mode"),timerH:m("timer"),remainingMin:Z,schedule:s("schedule"),scheduleStart:w&&/^\d{1,2}:\d{2}/.test(w)?w.slice(0,5).padStart(5,"0"):null,scheduleDuration:m("schedule_duration"),scheduleRepeat:E==="once"||E==="daily"?E:null,stages:T,displayUnit:P==="celsius"||P==="fahrenheit"?P:null,has:r}}function q2(L){return L.online?L.power?L.fast?"fast":L.sleep?"sleep":"heat":"off":"offline"}function D3(L){let C=q2(L);return C==="heat"&&L.heating===!1?L.measuredC!==null&&L.targetC!==null&&L.measuredC>L.targetC?"cooling":"holding":C==="heat"?"heating":C}function N3(L,C){return L.displayUnit==="celsius"?"\xB0C":L.displayUnit==="fahrenheit"?"\xB0F":C}function I3(L,C){return C==="\xB0F"?Math.round(L*9/5+32):L}var G0=["sleep_stage_1","sleep_stage_2","sleep_stage_3","sleep_stage_4"];function W3(L,C){if(!L.online)return L;let H=(r,t)=>C.resolve(r,t),V=H("power",L.power),M=H("targetC",L.targetC),e=V!==L.power||M!==L.targetC?V&&M!==null&&L.measuredC!==null?L.measuredC<M:V?null:!1:L.heating;return{...L,power:V,heating:e,targetC:M,fast:H("fast",L.fast),sleep:H("sleep",L.sleep),timerH:H("timerH",L.timerH),schedule:H("schedule",L.schedule),scheduleStart:H("scheduleStart",L.scheduleStart),scheduleDuration:H("scheduleDuration",L.scheduleDuration),scheduleRepeat:H("scheduleRepeat",L.scheduleRepeat),stages:L.stages.map((r,t)=>H(`stage${t}`,r)),displayUnit:H("displayUnit",L.displayUnit)}}function F(L,C){let H=L.entities[C];if(!H)throw new Error(`The mat has no ${C} entity.`);return H}function U3(L,C,H,V){let M=e=>L.callService("switch",V?"turn_on":"turn_off",{entity_id:e});switch(H){case"power":return L.callService("climate","set_hvac_mode",{entity_id:C.climate,hvac_mode:V?"heat":"off"});case"targetC":return L.callService("climate","set_temperature",{entity_id:C.climate,temperature:y(Number(V),s1(L))});case"fast":return M(F(C,"fast_heat"));case"sleep":return M(F(C,"sleep_mode"));case"schedule":return M(F(C,"schedule"));case"timerH":return L.callService("number","set_value",{entity_id:F(C,"timer"),value:V});case"scheduleDuration":return L.callService("number","set_value",{entity_id:F(C,"schedule_duration"),value:V});case"scheduleStart":return L.callService("time","set_value",{entity_id:F(C,"schedule_start"),time:`${V}:00`});case"scheduleRepeat":return L.callService("select","select_option",{entity_id:F(C,"schedule_repeat"),option:V});case"displayUnit":return L.callService("select","select_option",{entity_id:F(C,"display_unit"),option:V});case"stage0":case"stage1":case"stage2":case"stage3":{let e=F(C,G0[Number(H.slice(5))]),r=L.states[e]?.attributes.unit_of_measurement;return L.callService("number","set_value",{entity_id:e,value:I3(Number(V),r)})}}}function G3(L,C){return L.callService("button","press",{entity_id:F(C,"refresh")})}var p2=class{constructor(C=()=>performance.now(),H=3e3){this.entries=new Map;this.now=C,this.ttl=H}edit(C,H){this.entries.set(C,{value:H,sent:!1,expires:1/0})}send(C,H){this.entries.set(C,{value:H,sent:!0,expires:this.now()+this.ttl})}resolve(C,H){let V=this.entries.get(C);return V?V.sent&&(V.value===H||this.now()>=V.expires)?(this.entries.delete(C),H):V.value:H}drop(C){this.entries.delete(C)}get waiting(){return[...this.entries.values()].some(C=>C.sent)}nextExpiry(){let C;for(let H of this.entries.values())H.sent&&(C===void 0||H.expires<C)&&(C=H.expires);return C===void 0?void 0:Math.max(0,C-this.now())}get size(){return this.entries.size}};var Q3=l`
  ${w3}
  :host, ha-card { display: block; min-width: 0; max-width: 100%; }
  .card, .settings {
    --catmat-ember: var(--state-climate-heat-color, #ff8100);
    --catmat-arc: color-mix(in srgb, var(--catmat-ember) 45%, #911800);
    --catmat-on-arc: white;
    --lu-accent: var(--catmat-arc);
    --lu-accent-ink: var(--catmat-on-arc);
    --lu-accent-soft: color-mix(in srgb, var(--catmat-arc) 13%, transparent);
    font-family: var(--lu-font);
    font-size: var(--lu-type-body);
    font-variant-numeric: tabular-nums;
    color: var(--lu-ink);
    color-scheme: light;
    overflow-wrap: anywhere;
    line-height: 1.35;
  }
  catmat-lu-root[data-scheme="dark"] .card, .settings[data-scheme="dark"] {
    --catmat-arc: var(--catmat-ember);
    --catmat-on-arc: #1d0f00;
    color-scheme: dark;
  }
  .card { container: mat / inline-size; padding: 16px 16px 8px; }
  .card *, .settings * { box-sizing: border-box; min-width: 0; }
  button, input, catmat-lu-button { touch-action: manipulation; }
  button { color: inherit; font: inherit; cursor: pointer; padding: 0; border: none; background: transparent; -webkit-tap-highlight-color: transparent; }
  button:disabled, input:disabled { opacity: var(--lu-material-disabled-opacity); cursor: default; }
  button:focus-visible, input:focus-visible, .timer-value:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  h2, h3, p { margin: 0; }
  .glyph { flex: none; width: 1.25em; height: 1.25em; fill: currentColor; }
  .head, .summary, .current, .status, .timer, .timer-control, .timer-title, .schedule, .tile, .message, .notice { display: flex; align-items: center; }
  .head { gap: 8px; }
  .titles { flex: 1; }
  .name { font-size: 1.2rem; line-height: 1.25; font-weight: 600; }
  .gear, .power { flex: none; }
  .summary { gap: 4px 12px; flex-wrap: wrap; margin-top: 4px; color: var(--lu-ink-2); font-size: var(--lu-type-label); }
  .status, .current { gap: 4px; }
  .status { font-weight: 500; color: var(--lu-ink); }
  .live { color: var(--catmat-arc); }
  .sending, .arming-spin { width: 15px; height: 15px; flex: none; border-radius: 50%; border: 2px solid var(--lu-accent-soft); border-top-color: var(--catmat-arc); }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .message { padding: 20px; gap: 12px; }
  .notice { flex-wrap: wrap; gap: 8px; padding: 12px; border-radius: var(--lu-radius-row); background: var(--lu-material-control); font-size: var(--lu-type-label); }
  .card > .notice { margin-block-start: 12px; }
  .notice p { flex: 1 1 10rem; }
  .offline .glyph { color: var(--lu-danger); }
  .arming { background: var(--lu-accent-soft); padding-block: 6px; }
  .retry { margin-inline-start: auto; }

  .body { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 16px; padding-top: 12px; }
  .art, .picture { width: 100%; height: 100%; display: block; }
  .picture { border-radius: var(--lu-radius-row); }
  .dial-controls { display: flex; justify-content: space-between; margin: -18px 14% 0; }
  .dial-controls catmat-lu-button { position: relative; --lu-target: 52px; }
  .actions { display: grid; align-content: center; gap: 12px; }
  .actions:empty { display: none; }
  .modes { display: flex; flex-wrap: wrap; gap: 10px; }
  .tile {
    flex: 1 1 7rem; justify-content: center; gap: 10px; padding: 10px 12px;
    min-height: 52px; font-weight: 500; border-radius: var(--lu-radius-pill, 999px);
    background: var(--lu-material-control); border: 1px solid var(--lu-edge-raised);
  }
  .tile-icon { position: relative; display: grid; flex: none; }
  .tile .glyph { color: var(--lu-ink-2); width: 22px; height: 22px; }
  .tile .badge { position: absolute; right: -5px; bottom: -4px; width: 14px; height: 14px; transform: scale(0); fill: var(--catmat-arc); }
  .badge path { fill: var(--catmat-on-arc); }
  .tile[aria-pressed="true"] { background: var(--lu-accent-soft); border-color: var(--catmat-arc); }
  .tile[aria-pressed="true"] .badge { transform: scale(1); }
  .tile[aria-pressed="true"] .glyph { color: var(--catmat-arc); }
  .timer { flex-wrap: wrap; justify-content: space-between; gap: 10px 8px; }
  .timer-title { gap: 8px; font-weight: 500; }
  .left { display: block; margin-top: 2px; font-size: var(--lu-type-label); color: var(--lu-ink-2); }
  .timer-control { background: var(--lu-material-control); border-radius: var(--lu-radius-pill, 999px); justify-content: space-between; margin-inline-start: auto; }
  .timer-value { display: flex; align-items: baseline; justify-content: center; min-width: 4ch; gap: .2em; font-weight: 600; border-radius: var(--lu-radius-control); }
  .timer-unit { font-weight: 400; }
  .schedule { min-height: var(--lu-target); gap: 8px; border-top: 1px solid var(--lu-edge); text-align: start; font-size: var(--lu-type-label); }
  .schedule .glyph { width: 20px; height: 20px; color: var(--lu-ink-2); }
  .schedule span { flex: 1; }
  .schedule:dir(rtl) .glyph:last-child { transform: rotate(180deg); }
  @container mat (max-width: 275px) {
    .head { display: grid; grid-template-columns: 1fr auto auto; }
    .titles { display: contents; }
    .summary { grid-column: 1 / -1; grid-row: 2; margin-top: 0; }
    .dial-controls { margin: 2px 10% 0; }
    .tile { gap: 6px; padding-inline: 6px; }
    .timer-control { flex: auto; }
  }
  @container mat (min-width: 560px) {
    .head { padding-inline: 6px; }
    .body { grid-template-columns: minmax(0, 1fr) minmax(270px, 1fr); gap: clamp(20px, 5cqi, 64px); padding: 8px 6px 12px; }
    .actions { gap: 20px; }
    .modes { gap: 12px; }
    .tile { min-height: 56px; }
    .schedule { padding-block: 14px; font-size: var(--lu-type-body); }
    .timer { gap: 12px; }
    .timer-title { gap: 6px; }
  }
  @container mat (min-width: 820px) {
    .body { padding-inline: 4cqi; }
    .dial { --mat-dial-size: 390px; }
  }
  @media (hover: hover) and (pointer: fine) {
    .tile:enabled:hover { border-color: var(--lu-ink-2); }
    .schedule:hover .glyph:last-child { color: var(--catmat-arc); }
  }

  .settings, .group { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .settings { gap: 20px; padding-bottom: 8px; }
  .group + .group, .settings-actions { padding-top: 16px; border-top: 1px solid var(--lu-edge); }
  h3 { font-size: 1.08rem; font-weight: 600; }
  .field, .group-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: var(--lu-target); flex-wrap: wrap; }
  input[type="time"] { max-width: 100%; min-height: var(--lu-target); padding-inline: 12px; font: inherit; color: inherit; background: var(--lu-material-control); border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); }
  .switch { flex: none; display: grid; place-items: center; width: 56px; height: 48px; position: relative; }
  .switch::before { content: ""; position: absolute; inset: 8px 0; border: 1px solid var(--lu-track-readable); border-radius: 16px; background: var(--lu-material-control); }
  .knob { position: absolute; top: 12px; left: 4px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--lu-ink-2); color: transparent; }
  .knob svg { width: 16px; height: 16px; fill: currentColor; }
  .switch[aria-checked="true"]::before { background: var(--catmat-arc); border-color: var(--catmat-arc); }
  .switch[aria-checked="true"] .knob { transform: translateX(24px); background: var(--catmat-on-arc); color: var(--catmat-arc); }
  @media (prefers-reduced-motion: no-preference) {
    .tile, .knob, .badge, .power, .dial-controls catmat-lu-button { transition: transform 180ms var(--lu-ease), background-color 150ms ease, border-color 150ms ease; }
    .tile:enabled:active, .power:not([disabled]):active, .dial-controls catmat-lu-button:not([disabled]):active { transform: scale(.95); }
    .sending, .arming-spin { animation: spin 900ms linear infinite; }
    .card[data-paused] :is(.sending, .arming-spin) { animation-play-state: paused; }
  }
  @keyframes spin { to { transform: rotate(360deg); } }
`;var x1=400,z0=350,K0=0,q0={off:{glyph:l1,text:"Off",active:!1},heating:{glyph:$1,text:"Heating",active:!0},holding:{glyph:$1,text:"Holding",active:!1},cooling:{glyph:U2,text:"Cooling",active:!1},fast:{glyph:p1,text:"Fast heat",active:!0},sleep:{glyph:m1,text:"Sleep mode",active:!0},offline:{glyph:i1,text:"Offline",active:!1}},u1=class extends S{constructor(){super();this._uid=`c${++K0}`;this._store=new p2;this._timers=new Map;this._deps=[];this._inView=new P1(this);this._startHold=H=>V=>{if(!(!V.isPrimary||V.button!==0)){if(this._stopHold(),V.pointerType==="touch")this._tapStep=H;else if(H())R("light");else return;this._holdDelay=setTimeout(()=>{this._tapStep=void 0,H()&&(R("light"),this._holdRepeat=setInterval(()=>{H()?R("light"):this._stopHold()},100))},z0)}};this._endHold=()=>{this._tapStep?.()&&R("light"),this._stopHold()};this._stopHold=()=>{this._tapStep=void 0,clearTimeout(this._holdDelay),clearInterval(this._holdRepeat)};this._keyStep=H=>V=>{V.detail===0&&H()};this._timerKey=H=>{let V=this._lastTimer;if(V===null||!this._canControl)return;let M=null;H.key==="ArrowUp"||H.key==="ArrowRight"?M=Math.min(23,V+1):H.key==="ArrowDown"||H.key==="ArrowLeft"?M=Math.max(1,V-1):H.key==="PageUp"?M=Math.min(23,V+4):H.key==="PageDown"?M=Math.max(1,V-4):H.key==="Home"?M=1:H.key==="End"&&(M=23),!(M===null||M===V)&&(H.preventDefault(),this._lastTimer=M,this._set("timerH",M,x1))};this._lastTarget=null;this._lastTimer=null;this._canControl=!1;this._adjustable=!1;this._sheet=!1}static getConfigElement(){return document.createElement("catmat-card-editor")}static getStubConfig(H){return{type:"custom:catmat-card",entity:B3(H)[0]??""}}setConfig(H){if(!H||typeof H!="object")throw new Error("Invalid configuration");this._config?.entity!==H.entity&&this._discardPending(),this._config={...H}}getCardSize(){return 10}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}disconnectedCallback(){super.disconnectedCallback(),this._discardPending(),clearTimeout(this._redraw)}shouldUpdate(H){if(!H.has("hass")||H.size>1)return!0;let V=this.hass,M=this._rolesNow(),e=[V.entities,V.config?.unit_system?.temperature,V.themes?.darkMode];M&&e.push(V.states[M.climate],...Object.values(M.entities).map(t=>V.states[t]));let r=e.length===this._deps.length&&e.every((t,i)=>t===this._deps[i]);return this._deps=e,!r}_rolesNow(){let H=this._config?.entity;if(!(!H||!this.hass))return(this._rolesFor!==this.hass.entities||this._roles?.climate!==H)&&(this._roles=P3(this.hass,H),this._rolesFor=this.hass.entities),this._roles}_set(H,V,M=0){H==="power"&&!V&&(this._stopHold(),clearTimeout(this._timers.get("targetC")),this._timers.delete("targetC"),this._store.drop("targetC")),this._store.edit(H,V),(H==="power"||H==="fast"||H==="sleep"||H==="schedule")&&R("light"),clearTimeout(this._timers.get(H)),M===0?this._commit(H,V):this._timers.set(H,setTimeout(()=>this._commit(H,V),M)),this.requestUpdate()}_discardPending(){this._stopHold();for(let[H,V]of this._timers)clearTimeout(V),this._store.drop(H);this._timers.clear()}_commit(H,V){let M=this._rolesNow();M&&(this._timers.delete(H),this._store.send(H,V),this.requestUpdate(),clearTimeout(this._redraw),this._redraw=setTimeout(()=>this.requestUpdate(),3040),U3(this.hass,M,H,V).catch(()=>{this._store.drop(H),this.requestUpdate(),n1(this,{message:"Couldn't reach the mat",kind:"error",id:"catmat-send"})}))}_press(){let H=this._rolesNow();H&&G3(this.hass,H).catch(()=>n1(this,{message:"Couldn't reach the mat",kind:"error",id:"catmat-send"}))}_nudgeTarget(H){let V=this._lastTarget;if(V===null||!this._adjustable)return!1;let M=v1(V+H);return M===V?!1:(this._lastTarget=M,this._set("targetC",M,x1),!0)}_nudgeTimer(H){let V=this._lastTimer;if(V===null||!this._canControl)return!1;let M=Math.min(23,Math.max(1,V+H));return M===V?!1:(this._lastTimer=M,this._set("timerH",M,x1),!0)}render(){let H=this._config,V=this._rolesNow();if(!H?.entity||!V)return this._message(H?.entity?"This isn't a CatMat mat. Pick the climate entity of your mat.":"Pick your mat in the card settings.");let M=s1(this.hass),e=$3(this.hass,V);(!e.online||e.controlsReady===!1)&&this._discardPending();let r=W3(e,this._store);this._lastTarget=r.targetC,this._lastTimer=r.timerH;let t=q2(r),i=D3(r),o=this._store.waiting,A=this.hass.themes?.darkMode===!0,n=H.name?.trim()||this._deviceName(V)||"Heated bed",p=r.online,s=p&&r.controlsReady===!1,m=p&&!s;this._canControl=m;let T=N3(r,M),E=r.remainingMin!==null?Math.max(1,Math.ceil(r.remainingMin/60)):r.timerH,P=H.image?.startsWith("data:image/webp;base64,")?d`<img class="picture" src=${H.image} alt="" draggable="false" style=${`object-fit:${H.image_fit==="cover"?"cover":"contain"}`}>`:y3({mode:t,energy:this._energy(r,t),tempText:p&&r.power&&r.targetC!==null?String(y(r.targetC,T)):"",timeText:p&&r.power?E!==null?String(E):"--":"",uid:this._uid}),w=q0[i],Z=m&&r.power===!0&&r.targetC!==null;this._adjustable=Z;let x=r.schedule===!1?"Schedule off":r.scheduleStart?`${r.scheduleRepeat==="daily"?"Every day":r.scheduleRepeat==="once"?"Once":"Scheduled"} at ${r.scheduleStart}`:"Schedule on",v=r.has.timer&&p&&r.timerH!==null;return d`<ha-card>
      <catmat-lu-root mode="card" data-scheme=${A?"dark":"light"}>
        <div class="card" data-mode=${t} data-status=${i} ?data-heating=${e.heating===!0&&!!r.power} ?data-paused=${!this._inView.visible}>
          <header class="head">
            <div class="titles">
              <h2 class="name">${n}</h2>
              <div class="summary">
                <span class="status" role="status"><svg class=${`glyph${w.active?" live":""}`} viewBox="0 0 24 24" aria-hidden="true"><path d=${w.glyph}></path></svg>${w.text}</span>
                ${r.measuredC!==null?d`<span class="current"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${m3}></path></svg>Now ${F3(r.measuredC,M)}</span>`:a}
                ${o?d`<span class="sending" role="status" title="Sending to the mat"><span class="visually-hidden">Sending to the mat</span></span>`:a}
              </div>
            </div>
            <catmat-lu-button class="power" kind=${r.power?"primary":"secondary"} icon-only icon=${l1} label=${r.power?"Turn off":"Turn on"}
              ?disabled=${!m||r.power===null} @click=${()=>this._set("power",!r.power)}></catmat-lu-button>
            <catmat-lu-button class="gear" kind="quiet" icon-only icon=${I2} label="Mat settings" @click=${()=>this._sheet=!0}></catmat-lu-button>
          </header>

          ${p?s?d`<div class="notice arming" role="status">
              <span class="arming-spin" aria-hidden="true"></span>
              <p>Enabling controls…</p>
              ${r.has.refresh?d`<catmat-lu-button class="retry" kind="secondary" label="Retry" @click=${()=>this._press()}></catmat-lu-button>`:a}
            </div>`:a:d`<div class="notice offline" role="status"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${i1}></path></svg>
            <p><strong>Can't reach the mat.</strong> Check it's plugged in and on Wi-Fi.</p></div>`}

          <div class="body">

          <catmat-dial class="dial" .value=${r.targetC} .measured=${r.measuredC} .unit=${M} .power=${r.power===!0}
              .disabled=${!Z}
              @catmat-dial-change=${g=>this._set("targetC",g.detail.value,g.detail.immediate?0:x1)}>
            <div slot="art" class="art" aria-hidden="true">${P}</div>
            <div slot="controls" class="dial-controls">
              <catmat-lu-button kind="secondary" icon-only icon=${d2} label="Lower temperature" ?disabled=${!Z||(r.targetC??27)<=27}
                @pointerdown=${this._startHold(()=>this._nudgeTarget(-1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold} @click=${this._keyStep(()=>this._nudgeTarget(-1))}></catmat-lu-button>
              <catmat-lu-button kind="secondary" icon-only icon=${n2} label="Raise temperature" ?disabled=${!Z||(r.targetC??55)>=55}
                @pointerdown=${this._startHold(()=>this._nudgeTarget(1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold} @click=${this._keyStep(()=>this._nudgeTarget(1))}></catmat-lu-button>
            </div>
          </catmat-dial>

          <div class="actions">
          ${r.has.fast_heat||r.has.sleep_mode?d`<div class="modes">
            ${r.has.fast_heat?this._tile("Fast heat",p1,r.fast,!m,g=>this._set("fast",g)):a}
            ${r.has.sleep_mode?this._tile("Sleep",m1,r.sleep,!m,g=>this._set("sleep",g)):a}
          </div>`:a}

          ${v?d`<div class=${`timer${m?"":" disabled"}`}>
            <div class="timer-head">
              <div class="timer-title"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${G2}></path></svg>
                <span id=${`${this._uid}-timer-label`}>Auto-off</span></div>
              ${r.remainingMin!==null&&r.power?d`<span class="left">${E3(r.remainingMin)} left</span>`:a}
            </div>
            <div class="timer-control">
              <catmat-lu-button kind="quiet" icon-only icon=${d2} label="Shorter Auto-off"
                ?disabled=${!m||(r.timerH??1)<=1}
                @pointerdown=${this._startHold(()=>this._nudgeTimer(-1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold}
                @click=${this._keyStep(()=>this._nudgeTimer(-1))}></catmat-lu-button>
              <div class="timer-value" role="spinbutton" tabindex=${m?0:a}
                aria-labelledby=${`${this._uid}-timer-label`} aria-valuenow=${r.timerH} aria-valuemin=${1} aria-valuemax=${23}
                aria-valuetext=${`${r.timerH} h`} aria-disabled=${m?a:"true"} @keydown=${this._timerKey}>
                <span class="timer-num">${r.timerH}</span><span class="timer-unit">h</span>
              </div>
              <catmat-lu-button kind="quiet" icon-only icon=${n2} label="Longer Auto-off"
                ?disabled=${!m||(r.timerH??23)>=23}
                @pointerdown=${this._startHold(()=>this._nudgeTimer(1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold}
                @click=${this._keyStep(()=>this._nudgeTimer(1))}></catmat-lu-button>
            </div>
          </div>`:a}

          ${r.schedule!==null?d`<button class="schedule" type="button" @click=${()=>this._sheet=!0} aria-haspopup="dialog">
            <svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${N2}></path></svg>
            <span>${x}</span>
            <svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${l3}></path></svg>
          </button>`:a}
          </div>
          </div>
        </div>

        <catmat-lu-sheet .open=${this._sheet} .history=${!1} heading="Mat settings" @lu-close=${()=>this._sheet=!1}>
          ${this._settings(r,M)}
        </catmat-lu-sheet>
      </catmat-lu-root>
    </ha-card>`}_message(H){return d`<ha-card><catmat-lu-root mode="card"><div class="card message"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${$1}></path></svg><p>${H}</p></div></catmat-lu-root></ha-card>`}_deviceName(H){let V=this.hass.states[H.climate]?.attributes.friendly_name;return typeof V=="string"?V:void 0}_energy(H,V){if(V==="off"||V==="offline"||H.targetC===null)return 0;let M=.3+.7*R3(H.targetC);return V==="fast"?1:V==="sleep"?M*.55:M}_tile(H,V,M,e,r){return d`<button class="tile" type="button" aria-pressed=${M?"true":"false"} ?disabled=${e||M===null} @click=${()=>r(!M)}>
      <span class="tile-icon"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${V}></path></svg>
        <svg class="badge" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"></circle><path d=${A2} transform="translate(4 4) scale(.67)"></path></svg></span>
      <span class="tile-label">${H}</span>
    </button>`}_settings(H,V){let M=H.online,e=M&&H.controlsReady===!1,r=M&&!e,t=y(27,V),i=y(54,V);return d`<div class="settings" data-scheme=${this.hass.themes?.darkMode===!0?"dark":"light"}>
      ${M?d`
      ${e?d`<div class="notice arming" role="status"><span class="arming-spin" aria-hidden="true"></span><p>Enabling controls…</p></div>`:a}
      ${H.has.schedule?d`<section class="group">
        <div class="group-head"><h3>Schedule</h3>
          <button class="switch" type="button" role="switch" aria-label="Schedule" aria-checked=${H.schedule?"true":"false"} ?disabled=${!r||H.schedule===null}
            @click=${()=>this._set("schedule",!H.schedule)}><span class="knob"><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${A2}></path></svg></span></button></div>
        ${H.has.schedule_start?d`<label class="field"><span>Start</span>
          <input type="time" .value=${H.scheduleStart??""} ?disabled=${!r||H.schedule!==!0}
            @change=${o=>{let A=o.target.value;A&&this._set("scheduleStart",A)}}></label>`:a}
        ${H.has.schedule_duration?d`<catmat-lu-stepper label="Runs for" unit="h" min=${1} max=${23} step="1" .value=${H.scheduleDuration??1}
          ?disabled=${!r||H.schedule!==!0} decrease-label="Shorter" increase-label="Longer"
          @lu-change=${o=>this._set("scheduleDuration",o.detail.value,x1)}></catmat-lu-stepper>`:a}
        ${H.has.schedule_repeat?d`<catmat-lu-segmented label="Repeat" .value=${H.scheduleRepeat??""} ?disabled=${!r||H.schedule!==!0}
          .options=${[{value:"once",label:"Once"},{value:"daily",label:"Every day"}]}
          @lu-change=${o=>this._set("scheduleRepeat",o.detail.value)}></catmat-lu-segmented>`:a}
      </section>`:a}

      ${H.has.sleep_stage_1?d`<section class="group"><h3>Sleep temperatures</h3>
        ${H.stages.map((o,A)=>H.has[`sleep_stage_${A+1}`]?d`<catmat-lu-stepper label=${`Stage ${A+1}`} unit=${V} min=${t} max=${i} step="1"
          .value=${o===null?t:y(o,V)} ?disabled=${!r||o===null} decrease-label="Cooler" increase-label="Warmer"
          @lu-change=${n=>this._stage(A,o,n)}></catmat-lu-stepper>`:a)}
      </section>`:a}

      ${H.has.display_unit?d`<section class="group"><h3>Mat display</h3>
        <catmat-lu-segmented label="Temperature unit" .value=${H.displayUnit??""} ?disabled=${!r}
          .options=${[{value:"celsius",label:"\xB0C"},{value:"fahrenheit",label:"\xB0F"}]}
          @lu-change=${o=>this._set("displayUnit",o.detail.value)}></catmat-lu-segmented></section>`:a}

      ${H.has.refresh?d`<div class="settings-actions">
        <catmat-lu-button kind="secondary" icon=${W2} label="Update now" @click=${()=>this._press()}></catmat-lu-button>
      </div>`:a}`:d`<div class="notice offline" role="status"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${i1}></path></svg><p>Settings can be changed when the mat is back online.</p></div>`}
    </div>`}_stage(H,V,M){if(V===null)return;let e=s1(this.hass),r=M.detail.value,t=r>y(V,e)?1:-1,i=Math.min(54,Math.max(27,e==="\xB0C"?r:V+t));M.target.value=y(i,e),this._set(`stage${H}`,i,x1)}};u1.properties={hass:{attribute:!1},_config:{state:!0},_sheet:{state:!0}},u1.styles=Q3;var j0=512,X0=80*1024,Y0=4096,J0=8,C7=(L,C)=>new Promise(H=>L.toBlob(H,"image/webp",C)),H7=L=>new Promise((C,H)=>{let V=new FileReader;V.onload=()=>C(String(V.result)),V.onerror=()=>H(V.error),V.readAsDataURL(L)}),V7=L=>new Promise((C,H)=>{let V=URL.createObjectURL(L),M=new Image;M.onload=()=>{URL.revokeObjectURL(V),C(M)},M.onerror=()=>{URL.revokeObjectURL(V),H(new Error("That file is not a picture this browser can read."))},M.src=V});async function L7(L){let C=await V7(L),H=C.naturalWidth,V=C.naturalHeight;if(!H||!V)throw new Error("That picture is empty.");let M=Math.min(1,Y0/Math.max(H,V)),e=Math.max(1,Math.round(H*M)),r=Math.max(1,Math.round(V*M)),t=document.createElement("canvas");t.width=e,t.height=r;let i=t.getContext("2d",{willReadFrequently:!0});if(!i)throw new Error("This browser cannot process pictures.");i.drawImage(C,0,0,e,r);let{data:o}=i.getImageData(0,0,e,r),A=e,n=r,p=-1,s=-1;for(let Z=0;Z<r;Z++){let x=Z*e*4;for(let v=0;v<e;v++)o[x+v*4+3]>J0&&(v<A&&(A=v),v>p&&(p=v),Z<n&&(n=Z),s=Z)}if(p<0)throw new Error("That picture is fully transparent.");let m=p-A+1,T=s-n+1,E=Math.min(1,j0/Math.max(m,T)),P=Math.max(1,Math.round(m*E)),w=Math.max(1,Math.round(T*E));for(let Z=0;Z<6;Z++){let x=document.createElement("canvas");x.width=P,x.height=w;let v=x.getContext("2d");if(!v)throw new Error("This browser cannot process pictures.");v.imageSmoothingQuality="high",v.drawImage(t,A,n,m,T,0,0,P,w);for(let g of[.85,.7,.55,.4,.3]){let U1=await C7(x,g);if(!U1||U1.type!=="image/webp")throw new Error("This browser cannot save WebP pictures.");if(U1.size<=X0)return H7(U1)}P=Math.max(1,Math.round(P*.8)),w=Math.max(1,Math.round(w*.8))}throw new Error("Could not make that picture small enough. Try a simpler one.")}var c1=class extends S{constructor(){super();this._schema=[{name:"entity",required:!0,selector:{entity:{domain:"climate",integration:"catmat"}}},{name:"name",selector:{text:{}}}];this._label=H=>H.name==="entity"?"Mat":"Name";this._changed=H=>{H.stopPropagation(),this._emit({...this._config,...H.detail.value})};this._pick=async H=>{let V=H.target,M=V.files?.[0];if(V.value="",!(!M||!this._config)){this._busy=!0,this._error="";try{let e=await L7(M);this._emit({...this._config,image:e,image_fit:this._config.image_fit??"contain"})}catch(e){this._error=e instanceof Error?e.message:"That picture could not be used."}finally{this._busy=!1}}};this._remove=()=>{if(!this._config)return;let{image:H,image_fit:V,...M}=this._config;this._error="",this._emit(M)};this._fit=H=>()=>{this._config&&this._emit({...this._config,image_fit:H})};this._openPicker=()=>{this.renderRoot.querySelector("input[type=file]")?.click()};this._busy=!1,this._error=""}setConfig(H){this._config=H}_emit(H){this._config=H,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:H},bubbles:!0,composed:!0}))}render(){if(!this._config)return a;let{image:H}=this._config,V=this._config.image_fit==="cover"?"cover":"contain";return d`
      <ha-form .hass=${this.hass} .data=${this._config} .schema=${this._schema} .computeLabel=${this._label} @value-changed=${this._changed}></ha-form>
      <section class="photo" aria-label="Custom mat picture">
        <div class="head">Custom picture</div>
        <div class="row">
          ${H?d`<div class="preview"><img src=${H} alt="Preview of your mat picture" style="object-fit:${V}" /></div>`:a}
          <div class="actions">
            <button type="button" class="primary" ?disabled=${this._busy} @click=${this._openPicker}>${this._busy?"Preparing\u2026":H?"Change picture":"Choose picture"}</button>
            ${H?d`<button type="button" ?disabled=${this._busy} @click=${this._remove}>Remove</button>`:a}
          </div>
          <input type="file" accept="image/*" aria-label="Choose a mat picture" @change=${this._pick} />
        </div>
        ${H?d`<fieldset>
              <legend>Fit</legend>
              <label class="seg"><input type="radio" name="fit" .checked=${V==="contain"} @change=${this._fit("contain")} /><span>Fit whole picture</span></label>
              <label class="seg"><input type="radio" name="fit" .checked=${V==="cover"} @change=${this._fit("cover")} /><span>Fill frame</span></label>
            </fieldset>`:a}
        ${this._error?d`<p class="error" role="alert">${this._error}</p>`:a}
        <p class="hint">Stays on this dashboard only. Transparent edges are trimmed and the picture is shrunk to fit.</p>
      </section>
    `}};c1.properties={hass:{attribute:!1},_config:{state:!0},_busy:{state:!0},_error:{state:!0}},c1.styles=l`
    :host { display: block; }
    .photo { margin-top: 16px; display: grid; gap: 12px; color: var(--primary-text-color); }
    .head { font-weight: 500; font-size: 1rem; }
    .hint, .error { font-size: 0.875rem; margin: 0; }
    .hint { color: var(--secondary-text-color); }
    .error { color: var(--error-color, #db4437); }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .preview {
      width: 96px; height: 96px; flex: none; border-radius: 12px; overflow: hidden;
      border: 1px solid var(--divider-color);
      background: var(--secondary-background-color);
      display: grid; place-items: center;
    }
    .preview img { width: 100%; height: 100%; display: block; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    button {
      font: inherit; min-height: 44px; padding: 0 16px; border-radius: 22px; cursor: pointer;
      border: 1px solid var(--divider-color); background: transparent; color: var(--primary-text-color);
    }
    button.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
    button:disabled { opacity: 0.5; cursor: default; }
    button:focus-visible, input:focus-visible + span { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    fieldset { border: 0; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
    legend { padding: 0; margin-bottom: 4px; font-size: 0.875rem; color: var(--secondary-text-color); }
    label.seg { position: relative; }
    label.seg input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
    label.seg span {
      display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 22px;
      border: 1px solid var(--divider-color);
    }
    label.seg input:checked + span { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
    input[type="file"] { display: none; }
  `;var j3=150,X3=148,W1=120,h1=159,J=222,Z1=J/28,l2=L=>(L-27)*Z1,K3=L=>L*Math.PI/180,q3=L=>`${j3+W1*Math.cos(K3(L))} ${X3+W1*Math.sin(K3(L))}`,j2=`M${q3(h1)} A${W1} ${W1} 0 1 1 ${q3(h1+J)}`,M7=Array.from({length:29},(L,C)=>{let H=(27+C)%5===0;return u`<path transform="rotate(${h1+C*Z1} 150 148)" d="M250 148h${H?9:5}"></path>`}),S1=class extends S{constructor(){super(...arguments);this.value=null;this.measured=null;this.unit="\xB0C";this.power=!1;this.disabled=!1;this._preview=null;this._frame=0;this._down=H=>{if(this.disabled||this.value===null||this._drag||!H.isPrimary||H.button!==0||!H.target.matches(".grip, .hit"))return;let V=H.currentTarget,M=V.getBoundingClientRect(),e=M.width/300,r=this._drag={id:H.pointerId,x:M.left+j3*e,y:M.top+X3*e,radius:W1*e,offset:0,degrees:l2(this.value),lastTick:-1/0};V.setPointerCapture(H.pointerId),H.preventDefault(),this._preview=r.degrees,H.target.classList.contains("grip")?r.offset=this._bearing(H,r)-r.degrees:this._move(H)};this._move=H=>{let V=this._drag;if(!V||V.id!==H.pointerId||Math.hypot(H.clientX-V.x,H.clientY-V.y)<V.radius*.4)return;let M=(this._bearing(H,V)-V.offset+360)%360;V.degrees=M<=J?M:V.degrees>J/2?J:0,this._frame||(this._frame=requestAnimationFrame(this._paint))};this._paint=()=>{this._frame=0;let H=this._drag;if(!H||this.disabled||this.value===null)return;let V=this._preview??l2(this.value);this._preview=H.degrees;let M=performance.now();Math.round(V/Z1)!==Math.round(H.degrees/Z1)&&M-H.lastTick>=60&&(R("light"),H.lastTick=M)};this._up=H=>{let V=this._drag;if(V?.id!==H.pointerId)return;let M=27+Math.round(V.degrees/Z1),e=M!==this.value;e&&!this.disabled&&V.lastTick===-1/0&&R("light"),this._reset(),e&&this._choose(M,!0)};this._cancel=H=>{H.pointerId===this._drag?.id&&this._reset()};this._key=H=>{if(this.disabled||this.value===null||this._drag)return;let V;switch(H.key){case"ArrowUp":case"ArrowRight":V=this.value+1;break;case"ArrowDown":case"ArrowLeft":V=this.value-1;break;case"PageUp":V=this.value+5;break;case"PageDown":V=this.value-5;break;case"Home":V=27;break;case"End":V=55;break;default:return}H.preventDefault(),this._choose(v1(V),!1)}}_bearing(H,V){return(Math.atan2(H.clientY-V.y,H.clientX-V.x)*180/Math.PI-h1+360)%360}_reset(){cancelAnimationFrame(this._frame),this._frame=0,this._drag=void 0,this._preview=null}willUpdate(H){this._drag&&(this.disabled||this.value===null||H.has("unit"))&&this._reset()}disconnectedCallback(){this._reset(),super.disconnectedCallback()}_choose(H,V){this.disabled||this.value===null||H===this.value||this.dispatchEvent(new CustomEvent("catmat-dial-change",{detail:{value:H,immediate:V},bubbles:!0,composed:!0}))}render(){let H=this._preview??l2(this.value??27),V=this.value===null?null:27+Math.round(H/Z1),M=V!==null,e=M?String(y(V,this.unit)):"\u2013",r=this.measured,t=this.power&&M&&r!==null&&r>=27&&r<=55&&Math.abs(V-r)>=1.5,i=`transform:rotate(${H+h1}deg)`;return d`<div class="dial" ?data-dragging=${!!this._drag} ?data-on=${this.power&&M}>
      <div class="gauge" @pointerdown=${this._down} @pointermove=${this._move} @pointerup=${this._up} @pointercancel=${this._cancel} @lostpointercapture=${this._cancel}>
        <svg viewBox="0 0 300 216" aria-hidden="true" focusable="false">
          <path class="track" d=${j2}></path>
          <g class="ticks">${M7}</g>
          ${M?u`<path class=${this.power?"fill":"fill idle"} d=${j2} pathLength=${J} stroke-dasharray=${J} style=${`stroke-dashoffset:${J-H}`}></path>`:null}
          ${t?u`<circle class="marker" cx="270" cy="148" r="4" transform="rotate(${l2(r)+h1} 150 148)"></circle>`:null}
          <g class="rotor" style=${i}>
            ${M?u`<circle class="halo" cx="270" cy="148" r="24"></circle>
              <circle class="thumb" cx="270" cy="148" r="14"></circle>
              <circle class="dot" cx="270" cy="148" r="5"></circle>`:null}
          </g>
          <path class="hit" d=${j2}></path>
        </svg>
        <div class="art"><slot name="art"></slot></div>
        ${M?d`<div class="orbit" style=${i}><div class="grip" role="slider" tabindex=${this.disabled?-1:0} aria-label="Target temperature"
            aria-valuemin=${y(27,this.unit)} aria-valuemax=${y(55,this.unit)} aria-valuenow=${e}
            aria-valuetext=${`${e} degrees ${this.unit==="\xB0F"?"Fahrenheit":"Celsius"}`}
            aria-disabled=${String(this.disabled)} @keydown=${this._key}></div></div>`:null}
      </div>
      <div class="readout" aria-hidden="true">
        <div class="number"><span class="digits">${e}</span>${M?d`<span class="unit">${this.unit}</span>`:null}</div>
        <span class="caption">Target</span>
      </div>
      <slot name="controls"></slot>
    </div>`}};S1.properties={value:{attribute:!1},measured:{attribute:!1},unit:{type:String},power:{type:Boolean},disabled:{type:Boolean,reflect:!0},_preview:{state:!0}},S1.styles=l`
    :host { display: block; min-width: 0; }
    .dial {
      --dial-ink: var(--lu-ink-2);
      position: relative; container-type: inline-size; margin-inline: auto;
      width: min(100%, var(--mat-dial-size, 340px)); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
    }
    .dial[data-on] { --dial-ink: var(--catmat-arc); }
    .gauge { position: relative; aspect-ratio: 300 / 216; }
    svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .track, .fill, .ticks, .hit { fill: none; stroke-linecap: round; pointer-events: none; }
    .track { stroke: var(--lu-track-off); stroke-width: 11; }
    .fill { stroke: var(--dial-ink); stroke-width: 11; }
    .fill.idle { opacity: .45; }
    .ticks { stroke: color-mix(in srgb, var(--lu-ink) 36%, transparent); stroke-width: 2; }
    .marker { stroke: var(--lu-canvas); stroke-width: 1.5; fill: var(--lu-ink); }
    .hit { stroke: transparent; stroke-width: 48px; vector-effect: non-scaling-stroke; cursor: pointer; pointer-events: stroke; touch-action: none; }
    .rotor, .orbit { transform-origin: 50% 68.51852%; pointer-events: none; }
    .orbit { position: absolute; inset: 0; }
    .thumb { stroke: var(--dial-ink); stroke-width: 3.5; fill: var(--lu-canvas); }
    .dot { fill: var(--dial-ink); }
    .halo { fill: var(--dial-ink); opacity: 0; }
    .grip {
      position: absolute; left: 90%; top: 68.51852%; width: 56px; height: 56px; transform: translate(-50%, -50%);
      border-radius: 50%; touch-action: none; cursor: grab; pointer-events: auto;
    }
    .grip:focus-visible { outline: 2px solid var(--lu-ink); outline-offset: -4px; }
    :host([disabled]) :is(.hit, .grip) { pointer-events: none; }
    .art { position: absolute; inset: 24% 23% auto; height: 46%; pointer-events: none; }
    .readout { position: relative; margin-top: -20cqi; text-align: center; pointer-events: none; }
    .number { display: flex; justify-content: center; align-items: flex-start; font-variant-numeric: tabular-nums; font-size: 17cqi; font-weight: 600; line-height: 1.05; letter-spacing: -.04em; }
    .unit { font-size: .43em; margin: .24em 0 0 .08em; font-weight: 500; letter-spacing: 0; }
    .caption { display: block; font-size: var(--lu-type-label); line-height: 1.35; color: var(--lu-ink-2); }
    .dial:not([data-on]) .number { color: var(--lu-ink-2); }
    .dial[data-dragging] .halo { opacity: .2; }
    .dial[data-dragging] .number { color: var(--catmat-arc); }
    .dial[data-dragging] .gauge { cursor: grabbing; }
    @media (prefers-reduced-motion: no-preference) {
      .halo, .number { transition: opacity 140ms ease, transform 180ms var(--lu-ease), color 120ms ease; }
      .dial[data-dragging] .number { transform: scale(1.07); }
      .dial:not([data-dragging]) :is(.rotor, .orbit) { transition: transform 150ms var(--lu-ease); }
      .dial:not([data-dragging]) .fill { transition: stroke-dashoffset 150ms var(--lu-ease); }
    }
  `;s2("catmat",[B,I,q,W,j]);customElements.get("catmat-dial")||customElements.define("catmat-dial",S1);customElements.get("catmat-card")||(customElements.define("catmat-card",u1),customElements.define("catmat-card-editor",c1));var m2=window;m2.customCards=m2.customCards??[];m2.customCards.some(L=>L.type==="catmat-card")||m2.customCards.push({type:"catmat-card",name:"CatMat heated bed",description:"Temperature, heating modes, timer and schedule for a DiroPet heated cat bed.",preview:!0});
