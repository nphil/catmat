var L1="0.1.1";var k3=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;function _1(L,C){return`${L}-lu-${C}`}function I2(L){if(typeof L!="string"||!k3.test(L))throw new Error(`lucent-ha: prefix "${String(L)}" must be lowercase letters, digits and dashes, starting with a letter (for example "kestrel").`);if(L==="ha"||L.startsWith("ha-"))throw new Error(`lucent-ha: prefix "${L}" would put tags in Home Assistant's own ha-* namespace. Use your app's name.`);if(L==="lu")throw new Error(`lucent-ha: prefix "lu" is confusing next to the bare lu-* tags that iLedClock owns. Use your app's name.`)}function W2(L,C){let H=`-lu-${C}`;return L.endsWith(H)?L.slice(0,-H.length):""}function y3(L){let C=[],H=new Set,V=M=>{if(!H.has(M)){H.add(M);for(let e of M.luDeps)V(e);C.push(M)}};for(let M of L)V(M);return C}function o2(L,C){I2(L);let H={};for(let V of y3(C)){let M=V.luName;if(!M)throw new Error("lucent-ha: an element class has no luName.");let e=_1(L,M);H[M]=e;let r=customElements.get(e);if(r){let i=r.luVersion;i!==void 0&&i!==L1&&console.warn(`lucent-ha: <${e}> is already defined by lucent-ha ${i}; this bundle has ${L1}. Two versions of one prefix share elements: give each app its own prefix.`);continue}let t=class extends V{};t.luRegisteredPrefix=L,customElements.define(e,t)}return{prefix:L,version:L1,tags:H,tag(V){let M=H[V];if(!M)throw new Error(`lucent-ha: no "${V}" element was registered for prefix "${L}".`);return M}}}var R1=globalThis,F1=R1.ShadowRoot&&(R1.ShadyCSS===void 0||R1.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,A2=Symbol(),U2=new WeakMap,m1=class{constructor(C,H,V){if(this._$cssResult$=!0,V!==A2)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=C,this.t=H}get styleSheet(){let C=this.o,H=this.t;if(F1&&C===void 0){let V=H!==void 0&&H.length===1;V&&(C=U2.get(H)),C===void 0&&((this.o=C=new CSSStyleSheet).replaceSync(this.cssText),V&&U2.set(H,C))}return C}toString(){return this.cssText}},z=L=>new m1(typeof L=="string"?L:L+"",void 0,A2),p=(L,...C)=>{let H=L.length===1?L[0]:C.reduce((V,M,e)=>V+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(M)+L[e+1],L[0]);return new m1(H,L,A2)},G2=(L,C)=>{if(F1)L.adoptedStyleSheets=C.map(H=>H instanceof CSSStyleSheet?H:H.styleSheet);else for(let H of C){let V=document.createElement("style"),M=R1.litNonce;M!==void 0&&V.setAttribute("nonce",M),V.textContent=H.cssText,L.appendChild(V)}},d2=F1?L=>L:L=>L instanceof CSSStyleSheet?(C=>{let H="";for(let V of C.cssRules)H+=V.cssText;return z(H)})(L):L;var{is:w3,defineProperty:T3,getOwnPropertyDescriptor:P3,getOwnPropertyNames:B3,getOwnPropertySymbols:_3,getPrototypeOf:R3}=Object,E1=globalThis,Q2=E1.trustedTypes,F3=Q2?Q2.emptyScript:"",E3=E1.reactiveElementPolyfillSupport,s1=(L,C)=>L,n2={toAttribute(L,C){switch(C){case Boolean:L=L?F3:null;break;case Object:case Array:L=L==null?L:JSON.stringify(L)}return L},fromAttribute(L,C){let H=L;switch(C){case Boolean:H=L!==null;break;case Number:H=L===null?null:Number(L);break;case Object:case Array:try{H=JSON.parse(L)}catch{H=null}}return H}},q2=(L,C)=>!w3(L,C),z2={attribute:!0,type:String,converter:n2,reflect:!1,useDefault:!1,hasChanged:q2};Symbol.metadata??=Symbol("metadata"),E1.litPropertyMetadata??=new WeakMap;var _=class extends HTMLElement{static addInitializer(C){this._$Ei(),(this.l??=[]).push(C)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(C,H=z2){if(H.state&&(H.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(C)&&((H=Object.create(H)).wrapped=!0),this.elementProperties.set(C,H),!H.noAccessor){let V=Symbol(),M=this.getPropertyDescriptor(C,V,H);M!==void 0&&T3(this.prototype,C,M)}}static getPropertyDescriptor(C,H,V){let{get:M,set:e}=P3(this.prototype,C)??{get(){return this[H]},set(r){this[H]=r}};return{get:M,set(r){let t=M?.call(this);e?.call(this,r),this.requestUpdate(C,t,V)},configurable:!0,enumerable:!0}}static getPropertyOptions(C){return this.elementProperties.get(C)??z2}static _$Ei(){if(this.hasOwnProperty(s1("elementProperties")))return;let C=R3(this);C.finalize(),C.l!==void 0&&(this.l=[...C.l]),this.elementProperties=new Map(C.elementProperties)}static finalize(){if(this.hasOwnProperty(s1("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(s1("properties"))){let H=this.properties,V=[...B3(H),..._3(H)];for(let M of V)this.createProperty(M,H[M])}let C=this[Symbol.metadata];if(C!==null){let H=litPropertyMetadata.get(C);if(H!==void 0)for(let[V,M]of H)this.elementProperties.set(V,M)}this._$Eh=new Map;for(let[H,V]of this.elementProperties){let M=this._$Eu(H,V);M!==void 0&&this._$Eh.set(M,H)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(C){let H=[];if(Array.isArray(C)){let V=new Set(C.flat(1/0).reverse());for(let M of V)H.unshift(d2(M))}else C!==void 0&&H.push(d2(C));return H}static _$Eu(C,H){let V=H.attribute;return V===!1?void 0:typeof V=="string"?V:typeof C=="string"?C.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(C=>this.enableUpdating=C),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(C=>C(this))}addController(C){(this._$EO??=new Set).add(C),this.renderRoot!==void 0&&this.isConnected&&C.hostConnected?.()}removeController(C){this._$EO?.delete(C)}_$E_(){let C=new Map,H=this.constructor.elementProperties;for(let V of H.keys())this.hasOwnProperty(V)&&(C.set(V,this[V]),delete this[V]);C.size>0&&(this._$Ep=C)}createRenderRoot(){let C=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return G2(C,this.constructor.elementStyles),C}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(C=>C.hostConnected?.())}enableUpdating(C){}disconnectedCallback(){this._$EO?.forEach(C=>C.hostDisconnected?.())}attributeChangedCallback(C,H,V){this._$AK(C,V)}_$ET(C,H){let V=this.constructor.elementProperties.get(C),M=this.constructor._$Eu(C,V);if(M!==void 0&&V.reflect===!0){let e=(V.converter?.toAttribute!==void 0?V.converter:n2).toAttribute(H,V.type);this._$Em=C,e==null?this.removeAttribute(M):this.setAttribute(M,e),this._$Em=null}}_$AK(C,H){let V=this.constructor,M=V._$Eh.get(C);if(M!==void 0&&this._$Em!==M){let e=V.getPropertyOptions(M),r=typeof e.converter=="function"?{fromAttribute:e.converter}:e.converter?.fromAttribute!==void 0?e.converter:n2;this._$Em=M;let t=r.fromAttribute(H,e.type);this[M]=t??this._$Ej?.get(M)??t,this._$Em=null}}requestUpdate(C,H,V,M=!1,e){if(C!==void 0){let r=this.constructor;if(M===!1&&(e=this[C]),V??=r.getPropertyOptions(C),!((V.hasChanged??q2)(e,H)||V.useDefault&&V.reflect&&e===this._$Ej?.get(C)&&!this.hasAttribute(r._$Eu(C,V))))return;this.C(C,H,V)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(C,H,{useDefault:V,reflect:M,wrapped:e},r){V&&!(this._$Ej??=new Map).has(C)&&(this._$Ej.set(C,r??H??this[C]),e!==!0||r!==void 0)||(this._$AL.has(C)||(this.hasUpdated||V||(H=void 0),this._$AL.set(C,H)),M===!0&&this._$Em!==C&&(this._$Eq??=new Set).add(C))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(H){Promise.reject(H)}let C=this.scheduleUpdate();return C!=null&&await C,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[M,e]of this._$Ep)this[M]=e;this._$Ep=void 0}let V=this.constructor.elementProperties;if(V.size>0)for(let[M,e]of V){let{wrapped:r}=e,t=this[M];r!==!0||this._$AL.has(M)||t===void 0||this.C(M,void 0,e,t)}}let C=!1,H=this._$AL;try{C=this.shouldUpdate(H),C?(this.willUpdate(H),this._$EO?.forEach(V=>V.hostUpdate?.()),this.update(H)):this._$EM()}catch(V){throw C=!1,this._$EM(),V}C&&this._$AE(H)}willUpdate(C){}_$AE(C){this._$EO?.forEach(H=>H.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(C)),this.updated(C)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(C){return!0}update(C){this._$Eq&&=this._$Eq.forEach(H=>this._$ET(H,this[H])),this._$EM()}updated(C){}firstUpdated(C){}};_.elementStyles=[],_.shadowRootOptions={mode:"open"},_[s1("elementProperties")]=new Map,_[s1("finalized")]=new Map,E3?.({ReactiveElement:_}),(E1.reactiveElementVersions??=[]).push("2.1.2");var l2=globalThis,K2=L=>L,D1=l2.trustedTypes,j2=D1?D1.createPolicy("lit-html",{createHTML:L=>L}):void 0,m2="$lit$",R=`lit$${Math.random().toFixed(9).slice(2)}$`,s2="?"+R,D3=`<${s2}>`,j=document,x1=()=>j.createComment(""),u1=L=>L===null||typeof L!="object"&&typeof L!="function",v2=Array.isArray,V5=L=>v2(L)||typeof L?.[Symbol.iterator]=="function",p2=`[ 	
\f\r]`,v1=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,X2=/-->/g,Y2=/>/g,q=RegExp(`>|${p2}(?:([^\\s"'>=/]+)(${p2}*=${p2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),J2=/'/g,C5=/"/g,L5=/^(?:script|style|textarea|title)$/i,x2=L=>(C,...H)=>({_$litType$:L,strings:C,values:H}),o=x2(1),s=x2(2),M5=x2(3),X=Symbol.for("lit-noChange"),a=Symbol.for("lit-nothing"),H5=new WeakMap,K=j.createTreeWalker(j,129);function e5(L,C){if(!v2(L)||!L.hasOwnProperty("raw"))throw Error("invalid template strings array");return j2!==void 0?j2.createHTML(C):C}var r5=(L,C)=>{let H=L.length-1,V=[],M,e=C===2?"<svg>":C===3?"<math>":"",r=v1;for(let t=0;t<H;t++){let i=L[t],A,d,n=-1,l=0;for(;l<i.length&&(r.lastIndex=l,d=r.exec(i),d!==null);)l=r.lastIndex,r===v1?d[1]==="!--"?r=X2:d[1]!==void 0?r=Y2:d[2]!==void 0?(L5.test(d[2])&&(M=RegExp("</"+d[2],"g")),r=q):d[3]!==void 0&&(r=q):r===q?d[0]===">"?(r=M??v1,n=-1):d[1]===void 0?n=-2:(n=r.lastIndex-d[2].length,A=d[1],r=d[3]===void 0?q:d[3]==='"'?C5:J2):r===C5||r===J2?r=q:r===X2||r===Y2?r=v1:(r=q,M=void 0);let m=r===q&&L[t+1].startsWith("/>")?" ":"";e+=r===v1?i+D3:n>=0?(V.push(A),i.slice(0,n)+m2+i.slice(n)+R+m):i+R+(n===-2?t:m)}return[e5(L,e+(L[H]||"<?>")+(C===2?"</svg>":C===3?"</math>":"")),V]},Z1=class L{constructor({strings:C,_$litType$:H},V){let M;this.parts=[];let e=0,r=0,t=C.length-1,i=this.parts,[A,d]=r5(C,H);if(this.el=L.createElement(A,V),K.currentNode=this.el.content,H===2||H===3){let n=this.el.content.firstChild;n.replaceWith(...n.childNodes)}for(;(M=K.nextNode())!==null&&i.length<t;){if(M.nodeType===1){if(M.hasAttributes())for(let n of M.getAttributeNames())if(n.endsWith(m2)){let l=d[r++],m=M.getAttribute(n).split(R),g=/([.?@])?(.*)/.exec(l);i.push({type:1,index:e,name:g[2],strings:m,ctor:g[1]==="."?N1:g[1]==="?"?I1:g[1]==="@"?W1:J}),M.removeAttribute(n)}else n.startsWith(R)&&(i.push({type:6,index:e}),M.removeAttribute(n));if(L5.test(M.tagName)){let n=M.textContent.split(R),l=n.length-1;if(l>0){M.textContent=D1?D1.emptyScript:"";for(let m=0;m<l;m++)M.append(n[m],x1()),K.nextNode(),i.push({type:2,index:++e});M.append(n[l],x1())}}}else if(M.nodeType===8)if(M.data===s2)i.push({type:2,index:e});else{let n=-1;for(;(n=M.data.indexOf(R,n+1))!==-1;)i.push({type:7,index:e}),n+=R.length-1}e++}}static createElement(C,H){let V=j.createElement("template");return V.innerHTML=C,V}};function Y(L,C,H=L,V){if(C===X)return C;let M=V!==void 0?H._$Co?.[V]:H._$Cl,e=u1(C)?void 0:C._$litDirective$;return M?.constructor!==e&&(M?._$AO?.(!1),e===void 0?M=void 0:(M=new e(L),M._$AT(L,H,V)),V!==void 0?(H._$Co??=[])[V]=M:H._$Cl=M),M!==void 0&&(C=Y(L,M._$AS(L,C.values),M,V)),C}var $1=class{constructor(C,H){this._$AV=[],this._$AN=void 0,this._$AD=C,this._$AM=H}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(C){let{el:{content:H},parts:V}=this._$AD,M=(C?.creationScope??j).importNode(H,!0);K.currentNode=M;let e=K.nextNode(),r=0,t=0,i=V[0];for(;i!==void 0;){if(r===i.index){let A;i.type===2?A=new M1(e,e.nextSibling,this,C):i.type===1?A=new i.ctor(e,i.name,i.strings,this,C):i.type===6&&(A=new U1(e,this,C)),this._$AV.push(A),i=V[++t]}r!==i?.index&&(e=K.nextNode(),r++)}return K.currentNode=j,M}p(C){let H=0;for(let V of this._$AV)V!==void 0&&(V.strings!==void 0?(V._$AI(C,V,H),H+=V.strings.length-2):V._$AI(C[H])),H++}},M1=class L{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(C,H,V,M){this.type=2,this._$AH=a,this._$AN=void 0,this._$AA=C,this._$AB=H,this._$AM=V,this.options=M,this._$Cv=M?.isConnected??!0}get parentNode(){let C=this._$AA.parentNode,H=this._$AM;return H!==void 0&&C?.nodeType===11&&(C=H.parentNode),C}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(C,H=this){C=Y(this,C,H),u1(C)?C===a||C==null||C===""?(this._$AH!==a&&this._$AR(),this._$AH=a):C!==this._$AH&&C!==X&&this._(C):C._$litType$!==void 0?this.$(C):C.nodeType!==void 0?this.T(C):V5(C)?this.k(C):this._(C)}O(C){return this._$AA.parentNode.insertBefore(C,this._$AB)}T(C){this._$AH!==C&&(this._$AR(),this._$AH=this.O(C))}_(C){this._$AH!==a&&u1(this._$AH)?this._$AA.nextSibling.data=C:this.T(j.createTextNode(C)),this._$AH=C}$(C){let{values:H,_$litType$:V}=C,M=typeof V=="number"?this._$AC(C):(V.el===void 0&&(V.el=Z1.createElement(e5(V.h,V.h[0]),this.options)),V);if(this._$AH?._$AD===M)this._$AH.p(H);else{let e=new $1(M,this),r=e.u(this.options);e.p(H),this.T(r),this._$AH=e}}_$AC(C){let H=H5.get(C.strings);return H===void 0&&H5.set(C.strings,H=new Z1(C)),H}k(C){v2(this._$AH)||(this._$AH=[],this._$AR());let H=this._$AH,V,M=0;for(let e of C)M===H.length?H.push(V=new L(this.O(x1()),this.O(x1()),this,this.options)):V=H[M],V._$AI(e),M++;M<H.length&&(this._$AR(V&&V._$AB.nextSibling,M),H.length=M)}_$AR(C=this._$AA.nextSibling,H){for(this._$AP?.(!1,!0,H);C!==this._$AB;){let V=K2(C).nextSibling;K2(C).remove(),C=V}}setConnected(C){this._$AM===void 0&&(this._$Cv=C,this._$AP?.(C))}},J=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(C,H,V,M,e){this.type=1,this._$AH=a,this._$AN=void 0,this.element=C,this.name=H,this._$AM=M,this.options=e,V.length>2||V[0]!==""||V[1]!==""?(this._$AH=Array(V.length-1).fill(new String),this.strings=V):this._$AH=a}_$AI(C,H=this,V,M){let e=this.strings,r=!1;if(e===void 0)C=Y(this,C,H,0),r=!u1(C)||C!==this._$AH&&C!==X,r&&(this._$AH=C);else{let t=C,i,A;for(C=e[0],i=0;i<e.length-1;i++)A=Y(this,t[V+i],H,i),A===X&&(A=this._$AH[i]),r||=!u1(A)||A!==this._$AH[i],A===a?C=a:C!==a&&(C+=(A??"")+e[i+1]),this._$AH[i]=A}r&&!M&&this.j(C)}j(C){C===a?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,C??"")}},N1=class extends J{constructor(){super(...arguments),this.type=3}j(C){this.element[this.name]=C===a?void 0:C}},I1=class extends J{constructor(){super(...arguments),this.type=4}j(C){this.element.toggleAttribute(this.name,!!C&&C!==a)}},W1=class extends J{constructor(C,H,V,M,e){super(C,H,V,M,e),this.type=5}_$AI(C,H=this){if((C=Y(this,C,H,0)??a)===X)return;let V=this._$AH,M=C===a&&V!==a||C.capture!==V.capture||C.once!==V.once||C.passive!==V.passive,e=C!==a&&(V===a||M);M&&this.element.removeEventListener(this.name,this,V),e&&this.element.addEventListener(this.name,this,C),this._$AH=C}handleEvent(C){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,C):this._$AH.handleEvent(C)}},U1=class{constructor(C,H,V){this.element=C,this.type=6,this._$AN=void 0,this._$AM=H,this.options=V}get _$AU(){return this._$AM._$AU}_$AI(C){Y(this,C)}},t5={M:m2,P:R,A:s2,C:1,L:r5,R:$1,D:V5,V:Y,I:M1,H:J,N:I1,U:W1,B:N1,F:U1},$3=l2.litHtmlPolyfillSupport;$3?.(Z1,M1),(l2.litHtmlVersions??=[]).push("3.3.3");var i5=(L,C,H)=>{let V=H?.renderBefore??C,M=V._$litPart$;if(M===void 0){let e=H?.renderBefore??null;V._$litPart$=M=new M1(C.insertBefore(x1(),e),e,void 0,H??{})}return M._$AI(L),M};var u2=globalThis,c=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let C=super.createRenderRoot();return this.renderOptions.renderBefore??=C.firstChild,C}update(C){let H=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(C),this._$Do=i5(H,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return X}};c._$litElement$=!0,c.finalized=!0,u2.litElementHydrateSupport?.({LitElement:c});var N3=u2.litElementPolyfillSupport;N3?.({LitElement:c});(u2.litElementVersions??=[]).push("4.2.2");var I3=p`
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring) !important; }
  @media (forced-colors: active) {
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: 2px solid CanvasText; }
  }
`,k=p`
  *, *::before, *::after { box-sizing: border-box; }
  button, input, select, textarea { font: inherit; }
  button { color: inherit; }
  a { color: var(--lu-accent); }
  ${I3}
  button, a, input, select, textarea, summary, [tabindex] { scroll-margin-top: calc(var(--lu-top-chrome, 0px) + var(--lu-focus-scroll-clearance, 12px)); scroll-margin-bottom: calc(var(--lu-bottom-bar, 0px) + var(--lu-focus-scroll-clearance, 12px)); }
  .muted { color: var(--lu-ink-2); }
  .caption { color: var(--lu-ink-3); font-size: var(--lu-type-caption); }
  .icon { display: inline-block; flex: none; width: var(--lu-icon, 24px); height: var(--lu-icon, 24px); --mdc-icon-size: var(--lu-icon, 24px); fill: currentColor; }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`,N=p`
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
`,j0=p`
  .sheet { background: var(--lu-card); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-card); box-shadow: var(--lu-highlight-rest), var(--lu-shadow-rest); }
  .tile { background: var(--lu-tile); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); }
  .raised { background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised), var(--lu-shadow-raised); }
  .status-dot { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--lu-ink-3); }
  .status-dot.ok { background: var(--lu-positive); }
  .status-dot.warn { background: var(--lu-warning); }
  .status-dot.danger { background: var(--lu-danger); }
`;var o5=Symbol.for(""),W3=L=>{if(L?.r===o5)return L?._$litStatic$},A5=L=>({_$litStatic$:L,r:o5});var a5=new Map,Z2=L=>(C,...H)=>{let V=H.length,M,e,r=[],t=[],i,A=0,d=!1;for(;A<V;){for(i=C[A];A<V&&(e=H[A],(M=W3(e))!==void 0);)i+=M+C[++A],d=!0;A!==V&&t.push(e),r.push(i),A++}if(A===V&&r.push(C[V]),d){let n=r.join("$$lit$$");(C=a5.get(n))===void 0&&(r.raw=r,a5.set(n,C=r)),H=t}return L(C,...H)},I=Z2(o),J0=Z2(s),C7=Z2(M5);function G1(L,C,H,V={}){return L.dispatchEvent(new CustomEvent(C,{bubbles:!0,composed:!0,...V,detail:H}))}var v=class extends c{get luPrefix(){let C=this.constructor;return C.luRegisteredPrefix||W2(this.localName,C.luName)}luTag(C){return A5(_1(this.luPrefix,C))}emit(C,H,V){return G1(this,C,H,V)}};v.luName="";v.luDeps=[];v.luRegisteredPrefix="";v.luVersion=L1;function U3(L){return/^[Mm][\s\d.,-]/.test(L)}function b(L,C="icon"){return L?U3(L)?o`<svg class=${C} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${L}></path></svg>`:o`<ha-icon class=${C} .icon=${L} aria-hidden="true"></ha-icon>`:a}var G3=p`
  .pill.secondary:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-glass-raised); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) { color: var(--lu-ink); background-color: var(--lu-reading); border-color: color-mix(in srgb, var(--lu-danger) 55%, var(--lu-edge)); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px color-mix(in srgb, var(--lu-danger) 18%, var(--lu-glass-raised)); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) .icon { color: color-mix(in srgb, var(--lu-danger) 70%, var(--lu-ink)); }
  @media (hover: hover) and (pointer: fine) {
    .pill.secondary:hover:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-material-hover-wash), inset 0 0 0 999px var(--lu-glass-raised); }
  }
`,w=class extends v{constructor(){super(),this.internals=this.attachInternals(),this.kind="secondary",this.icon="",this.iconOnly=!1,this.label="",this.loading=!1,this.disabled=!1,this.href="",this.target="",this.type="button"}get blocked(){return this.disabled||this.loading}click(){this.blocked||this.renderRoot.querySelector(".button")?.click()}onClick(C){if(this.blocked){C.preventDefault(),C.stopImmediatePropagation();return}if(this.href)return;let H=this.internals.form;this.type==="submit"?H?.requestSubmit():this.type==="reset"&&H?.reset()}render(){let C=o`
      ${this.loading?o`<span class="spinner" aria-hidden="true"></span>`:b(this.icon)}
      ${this.iconOnly?a:o`<span class=${this.loading&&!this.icon?"label masked":"label"}><slot>${this.label}</slot></span>`}
    `,V=`button ${this.iconOnly?"icon-button":this.kind==="quiet"?"text-button":"pill"} ${this.kind}${this.loading?" loading":""}${this.icon||this.iconOnly?" has-icon":""}`,M=this.iconOnly?this.label||a:a;if(this.href){let e=this.target==="_blank";return o`<a class=${V} href=${this.disabled?a:this.href} target=${this.target||a} rel=${e?"noopener noreferrer":a}
        role=${this.disabled?"link":a} aria-disabled=${this.disabled?"true":a} aria-busy=${this.loading?"true":a} aria-label=${M} @click=${this.onClick}>${C}</a>`}return o`<button class=${V} type="button" ?disabled=${this.disabled} aria-busy=${this.loading?"true":a} aria-label=${M} @click=${this.onClick}>${C}</button>`}};w.luName="button";w.formAssociated=!0;w.shadowRootOptions={...c.shadowRootOptions,delegatesFocus:!0};w.properties={kind:{type:String,reflect:!0},icon:{type:String},iconOnly:{type:Boolean,attribute:"icon-only",reflect:!0},label:{type:String},loading:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},href:{type:String},target:{type:String},type:{type:String}};w.styles=[k,N,G3,p`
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
    `];var d5="M19,13H5V11H19V13Z",n5="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",p5="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var l5="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";function m5(L,C,H){if(H<=0)return null;switch(L){case"ArrowRight":case"ArrowDown":return(C+1+H)%H;case"ArrowLeft":case"ArrowUp":return(C-1+H)%H;case"Home":return 0;case"End":return H-1;default:return null}}var W=class extends v{constructor(){super(),this.options=[],this.value="",this.label="",this.disabled=!1}willUpdate(){this.toggleAttribute("data-tall",this.options.length===0||this.options.some(C=>C.count!==void 0||C.icon))}choose(C){this.disabled||C===this.value||(this.value=C,this.emit("lu-change",{value:C}))}onKeydown(C){let H=this.options.findIndex(e=>e.value===this.value),V=m5(C.key,Math.max(0,H),this.options.length);if(V===null)return;C.preventDefault(),this.renderRoot.querySelectorAll("button")[V]?.focus();let M=this.options[V];M&&this.choose(M.value)}onSelect(C){this.choose(C.target.value)}render(){let C=this.options.some(V=>V.value===this.value),H=o`<div class="tray" role="radiogroup" aria-label=${this.label||a} aria-disabled=${this.disabled?"true":a}>
      ${this.options.map((V,M)=>{let e=V.value===this.value,r=e||!C&&M===0,t=V.icon||V.count!==void 0;return o`<button type="button" role="radio" class="segment" aria-checked=${e?"true":"false"} tabindex=${r?0:-1} ?disabled=${this.disabled}
          @click=${()=>this.choose(V.value)} @keydown=${this.onKeydown}>
          <span class="name">${V.label}</span>
          ${t?o`<span class="meta">${b(V.icon)}${V.count??a}</span>`:a}
        </button>`})}
    </div>`;return this.options.length<=3?H:o`${H}<div class="picker">
      <select aria-label=${this.label||a} ?disabled=${this.disabled} @change=${this.onSelect}>
        ${this.options.map(V=>o`<option value=${V.value} .selected=${V.value===this.value}>${V.count===void 0?V.label:`${V.label} (${V.count})`}</option>`)}
      </select>
      ${b(p5)}
    </div>`}};W.luName="segmented";W.properties={options:{attribute:!1},value:{type:String},label:{type:String},disabled:{type:Boolean,reflect:!0}};W.styles=[k,p`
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
    `];function s5(L){if(!Number.isFinite(L))return 0;let C=String(Math.abs(L)),H=/e-(\d+)$/.exec(C);return H?Math.min(10,Number(H[1])+(C.split("e")[0].split(".")[1]?.length??0)):Math.min(10,C.split(".")[1]?.length??0)}function c2(L){let{min:C,step:H}=S1(L);return Math.max(s5(H),s5(C))}function Q3(L,C){return Number(L.toFixed(Math.min(10,Math.max(0,C))))}function S1(L){let C=Number.isFinite(L.min)?L.min:0,H=Number.isFinite(L.max)?Math.max(L.max,C):C,V=Number.isFinite(L.step)&&L.step>0?L.step:1;return{min:C,max:H,step:V}}function S2(L){return Math.floor((L.max-L.min)/L.step+1e-9)}function c1(L,C){let H=Math.min(S2(C),Math.max(0,L));return Q3(C.min+H*C.step,c2(C))}function h2(L,C){let H=S1(C);return Number.isFinite(L)?c1(Math.round((L-H.min)/H.step),H):H.min}function f2(L,C,H){let V=S1(H);if(!Number.isFinite(L)||C===0)return h2(L,V);let M=(L-V.min)/V.step,e=Math.round(M);return Math.abs(M-e)<1e-9?c1(e+C,V):c1(C>0?Math.ceil(M)+C-1:Math.floor(M)+C+1,V)}function v5(L,C,H){let V=S1(H);return C>0?L>=c1(S2(V),V):L<=V.min}function x5(L,C,H){return new Intl.NumberFormat(H,{minimumFractionDigits:C,maximumFractionDigits:C}).format(L)}function u5(L,C){return C===""?L:/^[%°]/.test(C)?`${L}${C}`:`${L} ${C}`}function Z5(L){return L<=0?400:100}function c5(L){switch(L){case"ArrowUp":case"ArrowRight":return 1;case"ArrowDown":case"ArrowLeft":return-1;case"PageUp":return 10;case"PageDown":return-10;case"Home":return"min";case"End":return"max";default:return null}}function S5(L,C,H){let V=S1(H);return C==="min"?V.min:C==="max"?c1(S2(V),V):f2(L,C,V)}var U=class extends v{constructor(){super(),this.holdRepeats=0,this.stopHold=()=>{clearTimeout(this.holdTimer),this.holdTimer=void 0,document.removeEventListener("visibilitychange",this.stopHold)},this.value=0,this.min=0,this.max=100,this.step=1,this.label="",this.unit="",this.error="",this.disabled=!1,this.decreaseLabel="Decrease",this.increaseLabel="Increase"}get range(){return{min:this.min,max:this.max,step:this.step}}disconnectedCallback(){super.disconnectedCallback(),this.stopHold()}willUpdate(C){(C.has("value")||C.has("min")||C.has("max")||C.has("step"))&&(this.value=h2(this.value,this.range))}nudge(C){return this.setValue(f2(this.value,C,this.range))}setValue(C){return this.disabled||C===this.value?!1:(this.value=C,this.emit("lu-change",{value:C}),!0)}startHold(C,H){if(this.disabled||H.pointerType==="mouse"&&H.button!==0||(H.currentTarget.setPointerCapture(H.pointerId),document.addEventListener("visibilitychange",this.stopHold),this.holdRepeats=0,!this.nudge(C)))return;let V=()=>{this.holdTimer=setTimeout(()=>{if(!this.nudge(C))return this.stopHold();this.holdRepeats+=1,V()},Z5(this.holdRepeats))};V()}onButtonClick(C,H){H.detail===0&&this.nudge(C)}onKeydown(C){let H=c5(C.key);this.disabled||H===null||C.altKey||C.ctrlKey||C.metaKey||(C.preventDefault(),this.setValue(S5(this.value,H,this.range)))}stepButton(C){let H=C<0,V=this.disabled||v5(this.value,C,this.range);return o`<button class="icon-button step" type="button" tabindex="-1" aria-label=${`${H?this.decreaseLabel:this.increaseLabel} ${this.label}`.trim()} ?disabled=${V}
      @pointerdown=${M=>this.startHold(C,M)} @pointerup=${this.stopHold} @pointercancel=${this.stopHold} @lostpointercapture=${this.stopHold} @blur=${this.stopHold}
      @click=${M=>this.onButtonClick(C,M)} @contextmenu=${M=>M.preventDefault()}>${b(H?d5:n5)}</button>`}render(){let C=x5(this.value,c2(this.range)),H=u5(C,this.unit);return o`<div class="field">
      <span class="label" id="label">${this.label}</span>
      <div class="control">
        ${this.stepButton(-1)}
        <div class="value" role="spinbutton" tabindex=${this.disabled?a:0} aria-labelledby="label" aria-valuenow=${this.value} aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuetext=${H}
          aria-disabled=${this.disabled?"true":a} aria-invalid=${this.error?"true":a} aria-describedby=${this.error?"error":a} @keydown=${this.onKeydown}>
          <span class="number">${C}</span>${this.unit?o`<span class="unit">${this.unit}</span>`:a}
        </div>
        ${this.stepButton(1)}
      </div>
      ${this.error?o`<p class="error" id="error">${b(l5)}<span>${this.error}</span></p>`:a}
    </div>`}};U.luName="stepper";U.properties={value:{type:Number},min:{type:Number},max:{type:Number},step:{type:Number},label:{type:String},unit:{type:String},error:{type:String},disabled:{type:Boolean,reflect:!0},decreaseLabel:{type:String,attribute:"decrease-label"},increaseLabel:{type:String,attribute:"increase-label"}};U.styles=[k,N,p`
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
    `];var Q1={now:()=>Date.now(),setTimeout:(L,C)=>globalThis.setTimeout(L,C),clearTimeout:L=>globalThis.clearTimeout(L)};var f={compact:680,wide:900,short:500,phone:600,smartMinHeight:440,hysteresis:20};var z1={press:90,label:120,focus:150,card:180,layer:220,exit:180,scroll:300,reduce:120,reorder:600,hold:1500},S={handleDismiss:24,anywhereDismiss:72,slop:10,dismissMs:160,resetMs:180,clickGuardMs:400};var h5=L=>(...C)=>({_$litDirective$:L,values:C}),q1=class{constructor(C){}get _$AU(){return this._$AM._$AU}_$AT(C,H,V){this._$Ct=C,this._$AM=H,this._$Ci=V}_$AS(C,H){return this.update(C,H)}update(C,H){return this.render(...H)}};var f5=new Map,h1=new WeakMap;function z3(L){let C=f5.get(L);return C||(C=new IntersectionObserver(H=>{for(let V of H)for(let M of h1.get(V.target)??[])M(V.isIntersecting)},{rootMargin:L}),f5.set(L,C)),C}function g5(L,C,H="0px"){if(typeof IntersectionObserver>"u")return C(!0),()=>{};let V=h1.get(L);V||h1.set(L,V=new Set),V.add(C);let M=z3(H);return M.observe(L),()=>{let e=h1.get(L);e?.delete(C),(!e||e.size===0)&&(h1.delete(L),M.unobserve(L))}}var f1=class{constructor(C,H={}){this.visible=!1,this._host=C,this._rootMargin=H.rootMargin??"0px",this._target=H.target,this._onChange=H.onChange,C.addController(this)}hostConnected(){this.observe()}hostDisconnected(){this._stop?.(),this._stop=void 0,this.visible=!1}observe(){this._stop?.();let C=this._target?this._target():this._host;C&&(this._stop=g5(C,H=>{H!==this.visible&&(this.visible=H,this._onChange?.(H),this._host.requestUpdate())},this._rootMargin))}};var q3='button, a[href], [role="radio"], [role="option"], [role="tab"], summary, [data-press]';function O5(L){let C=null,H=0,V=["pointerup","pointercancel","dragstart","contextmenu"],M=t=>{let i=t?window.addEventListener.bind(window):window.removeEventListener.bind(window);for(let A of V)i(A,e,!0);i("scroll",e,{capture:!0,passive:!0})};function e(){window.clearTimeout(H);let t=C;C=null,M(!1),t&&window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>t.removeAttribute("data-pressed")))}let r=t=>{let i=t;if(!(i.pointerType==="mouse"&&i.button!==0)){for(let A of i.composedPath())if(!(!(A instanceof HTMLElement)||!A.matches(q3))){if(A.disabled||A.getAttribute("aria-disabled")==="true")return;e(),C=A,A.setAttribute("data-pressed",""),H=window.setTimeout(e,1500),M(!0);return}}};return L.addEventListener("pointerdown",r,{capture:!0,passive:!0}),()=>{L.removeEventListener("pointerdown",r,!0),e()}}function g1(L){return typeof L=="object"&&L!==null&&!Array.isArray(L)}function b5(L){queueMicrotask(()=>{throw L})}function C1(){let L=document.activeElement;for(;L instanceof HTMLElement&&L.shadowRoot?.activeElement;)L=L.shadowRoot.activeElement;return L instanceof HTMLElement?L:null}function k5(){return typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches}function g2(){return typeof matchMedia=="function"&&matchMedia("(hover: none) and (pointer: coarse)").matches}function O1(L){return L instanceof HTMLTextAreaElement?!0:L instanceof HTMLInputElement?["text","search","email","url","tel","password","number",""].includes(L.type):L instanceof HTMLElement&&L.isContentEditable}function y5(L){let C=H=>L(H);return window.addEventListener("popstate",C),()=>window.removeEventListener("popstate",C)}function w5(L){return window.addEventListener("location-changed",L),()=>window.removeEventListener("location-changed",L)}function T5(L){return g1(L)&&g1(L.lu)?L.lu:{}}function e1(L){let C=T5(L).layer;if(!g1(C))return 0;let H=C.seq;return typeof H=="number"&&Number.isFinite(H)&&H>0?H:0}function P5(L,C){let H=g1(L)?L:{},V={...T5(H)};for(let[M,e]of Object.entries(C))e===void 0?delete V[M]:V[M]=e;return{...H,lu:V}}var K3=1e3,O2=1,B5=Symbol.for("lucent-ha:layers"),b2=class{constructor(C){this.apiVersion=O2,this._stack=[],this._queue=[],this._waiting=!1,this._timer=null,this._pumping=!1,this._settled=[],this._callbacks=[],this._draining=!1,this._env=C,this._nextSeq=Math.max(1,Math.floor(C.clock.now())),this._stopListening=C.addPopstate(V=>this._onPopstate(V.state)),this._stopLocation=C.addLocationChanged(()=>this._onLocationChanged());let H=e1(C.history.state);H>0&&(this._queue.push({kind:"pop",count:1,top:H}),this._pump())}pushLayer(C,H){let V={id:C,onClose:H,seq:0,open:!0,pushed:!1};return this._stack.push(V),this._queue.push({kind:"push",layer:V}),this._pump(),{id:C,get open(){return V.open},close:(M="api")=>this._close(V,M)}}closeTopLayer(C="api"){let H=this._stack[this._stack.length-1];return H===void 0?!1:(this._close(H,C),!0)}layerDepth(){return this._stack.length}releaseLayers(C){let H=this._stack.splice(0),V=0;for(let M of H)M.open=!1,M.pushed&&V++;return this._notifyClosed(H.reverse(),C),this._pump(),V}whenSettled(){return!this._waiting&&this._queue.length===0?null:new Promise(C=>{this._settled.push(C)})}dispose(){this._stopListening(),this._stopLocation(),this._endWait(),this._stack=[],this._queue=[],this._resolveSettled()}_close(C,H){let V=this._stack.indexOf(C);if(V<0)return;let M=this._stack.splice(V),e=0,r=0;for(let t of M)t.open=!1,t.pushed&&(e++,r=Math.max(r,t.seq));if(e>0){let t=this._queue[this._queue.length-1];t?.kind==="pop"?t.count+=e:this._queue.push({kind:"pop",count:e,top:r})}this._notifyClosed(M.reverse(),H),this._pump()}_onPopstate(C){this._endWait();let H=e1(C),V=this._stack.filter(e=>e.pushed&&e.seq>H);if(V.length>0){this._stack=this._stack.filter(e=>!V.includes(e));for(let e of V)e.open=!1}H>0&&!this._stack.some(e=>e.pushed&&e.seq===H)&&!this._queue.some(e=>e.kind==="pop")&&this._queue.unshift({kind:"pop",count:1,top:H}),this._notifyClosed(V.reverse(),"back"),this._pump()}_onLocationChanged(){let C;for(let H of this._stack)H.pushed&&(C=H);C===void 0||e1(this._env.history.state)===C.seq||this.releaseLayers("navigate")}_pump(){if(!this._pumping){this._pumping=!0;try{for(;!this._waiting&&this._queue.length>0;){let C=this._queue.shift();C?.kind==="push"?this._writeEntry(C.layer):C?.kind==="pop"&&this._startPop(C.count,C.top)}}finally{this._pumping=!1}!this._waiting&&this._queue.length===0&&this._resolveSettled()}}_writeEntry(C){if(!C.open)return;let{history:H}=this._env,V=Math.max(this._nextSeq,e1(H.state)+1);try{H.pushState(P5(H.state,{layer:{id:C.id,seq:V}}),"")}catch(M){this._env.onError(M);return}C.seq=V,C.pushed=!0,this._nextSeq=V+1}_startPop(C,H){e1(this._env.history.state)===H&&(this._waiting=!0,this._timer=this._env.clock.setTimeout(()=>{this._timer=null,this._waiting=!1,this._pump()},K3),this._env.history.go(-C))}_endWait(){this._timer!==null&&this._env.clock.clearTimeout(this._timer),this._timer=null,this._waiting=!1}_resolveSettled(){for(let C of this._settled.splice(0))C()}_notifyClosed(C,H){for(let V of C)this._callbacks.push({layer:V,reason:H});if(!this._draining){this._draining=!0;try{for(let V=this._callbacks.shift();V!==void 0;V=this._callbacks.shift())try{V.layer.onClose(V.reason)}catch(M){this._env.onError(M)}}finally{this._draining=!1}}}};function j3(L={}){return new b2({history:L.history??window.history,addPopstate:L.addPopstate??y5,addLocationChanged:L.addLocationChanged??w5,clock:L.clock??Q1,onError:L.onError??b5})}function X3(){let L=globalThis,C=L[B5];if(C===void 0){let H=j3();return L[B5]=H,H}if(C.apiVersion!==O2)throw new Error(`lucent-ha: the page already has a layer manager with apiVersion ${String(C.apiVersion)}, this copy needs ${O2}`);return C}function _5(L,C){return X3().pushLayer(L,C)}var{I:V4}=t5;var Y3={},R5=(L,C=Y3)=>L._$AH=C;var F5=h5(class extends q1{constructor(){super(...arguments),this.key=a}render(L,C){return this.key=L,C}update(L,[C,H]){return C!==this.key&&(R5(L),this.key=C),H}});var K1="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",E5="M20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.76,4 13.5,4.11 14.2,4.31L15.77,2.74C14.61,2.26 13.34,2 12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12M7.91,10.08L6.5,11.5L11,16L21,6L19.59,4.58L11,13.17L7.91,10.08Z",D5="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var k2={standard:4e3,action:5e3,error:8e3},$5=0;function y2(){return $5+=1,`lu-toast-${$5}`}function J3(L,C,H){let V=L==="error"?k2.error:k2.standard;if(C!==void 0&&!Number.isNaN(C)&&C>=0){if(C===0||C===1/0)return 0;V=C}return H?Math.max(V,k2.action):V}var j1=class{constructor(C={}){this._current=null,this._waiting=[],this._generation=0,this._timer=null,this._deadline=0,this._remaining=0,this._holds=new Set,this._scheduler=C.scheduler??Q1,this._onChange=C.onChange}get current(){return this._current?.toast??null}get pending(){return this._waiting.length}show(C){let H=C.id??y2(),V={id:H,dismiss:()=>this.dismiss(H)};if(!C.message)return V;let M=C.actionLabel??"",e=C.onAction,r=M!==""&&e!==void 0,t={id:H,message:C.message,kind:C.kind??"info",actionLabel:r?M:"",onAction:r?e:void 0,durationMs:J3(C.kind,C.durationMs,r)};if(this._current?.toast.id===H)return this._present(t),V;let i=this._waiting.findIndex(A=>A.id===H);return i>=0?this._waiting[i]=t:this._current?this._waiting.push(t):this._present(t),V}dismiss(C){if(C===void 0||this._current?.toast.id===C){this._current&&this._closeCurrent();return}this._waiting=this._waiting.filter(H=>H.id!==C)}pause(C){if(this._holds.has(C))return;let H=this._holds.size===0;this._holds.add(C),H&&this._timer!==null&&(this._remaining=Math.max(0,this._deadline-this._scheduler.now()),this._clearTimer())}resume(C){!this._holds.delete(C)||this._holds.size>0||this._current&&this._current.toast.durationMs>0&&this._arm(this._remaining)}runAction(){let C=this._current?.entry.onAction;return C?(this._closeCurrent(),C(),!0):!1}takeAll(){let C=this._current?[this._current.entry,...this._waiting]:[...this._waiting];return this.clear(),C.map(H=>({id:H.id,message:H.message,kind:H.kind,actionLabel:H.actionLabel,onAction:H.onAction,durationMs:H.durationMs}))}clear(){this._clearTimer(),this._waiting=[],this._holds.clear(),this._current&&(this._current=null,this._onChange?.(null))}_present(C){this._clearTimer(),this._generation+=1,this._current={toast:{id:C.id,message:C.message,kind:C.kind,actionLabel:C.actionLabel,durationMs:C.durationMs,generation:this._generation},entry:C},this._remaining=C.durationMs,C.durationMs>0&&this._holds.size===0&&this._arm(C.durationMs),this._onChange?.(this._current.toast)}_closeCurrent(){this._clearTimer(),this._current=null;let C=this._waiting.shift();C?this._present(C):this._onChange?.(null)}_arm(C){this._clearTimer();let H=this._generation;this._deadline=this._scheduler.now()+C,this._timer=this._scheduler.setTimeout(()=>{this._current?.toast.generation===H&&(this._timer=null,this._closeCurrent())},C)}_clearTimer(){this._timer!==null&&(this._scheduler.clearTimeout(this._timer),this._timer=null)}};var b1=new Set,N5=!1;function I5(L){return b1.add(L),()=>{b1.delete(L)}}function W5(L){for(let C of b1)C.dismiss(L)}function r1(L,C){let H={...C,id:C.id??y2()};if(G1(L,"lu-toast",H,{cancelable:!0})){let M,e=1/0;for(let r of b1){let t=C0(r,L);t<e&&(M=r,e=t)}M?.show(H)}return b1.size===0&&!N5&&(N5=!0,console.warn("lucent-ha: showToast() found no toast host. Put your content inside the toolkit's root or app-shell element (they show toasts).")),{id:H.id,dismiss:()=>W5(H.id)}}function C0(L,C){let H=0;for(let V=L;V;V=V.parentNode??V.host??null){if(V===C)return H;H+=1}return 1/0}function U5(){return typeof HTMLElement<"u"&&"popover"in HTMLElement.prototype}var F=class extends v{constructor(){super(),this._queue=new j1({onChange:C=>this._onChange(C)}),this._watchingVisibility=!1,this._onVisibility=()=>{document.hidden?this._queue.pause("hidden"):this._queue.resume("hidden")},this._holdPointer=()=>this._queue.pause("pointer"),this._releasePointer=()=>this._queue.resume("pointer"),this._holdFocus=()=>this._queue.pause("focus"),this._releaseFocus=C=>{C.relatedTarget instanceof Node&&this.renderRoot.contains(C.relatedTarget)||this._queue.resume("focus")},this._runAction=()=>{this._queue.runAction()},this._dismiss=()=>this._queue.dismiss(),this.dismissLabel="Dismiss",this._view=null,this._announce=""}connectedCallback(){super.connectedCallback(),this._unregister=I5(this)}disconnectedCallback(){super.disconnectedCallback(),this._unregister?.(),this._unregister=void 0,this._queue.clear(),clearTimeout(this._leaveTimer),this._view=null}show(C){return this._queue.show(C)}dismiss(C){this._queue.dismiss(C)}takeAll(){return this._queue.takeAll()}_onChange(C){if(clearTimeout(this._leaveTimer),this._queue.resume("pointer"),this._queue.resume("focus"),C){this._view={toast:C,leaving:!1},this._announce=C.message,this._watchVisibility(!0);return}this._announce="",this._watchVisibility(!1),this._view&&(this._view={toast:this._view.toast,leaving:!0},this._leaveTimer=setTimeout(()=>{this._view=null},z1.exit))}_watchVisibility(C){C!==this._watchingVisibility&&(this._watchingVisibility=C,C?(document.addEventListener("visibilitychange",this._onVisibility),this._onVisibility()):(document.removeEventListener("visibilitychange",this._onVisibility),this._queue.resume("hidden")))}updated(C){if(!C.has("_view"))return;let H=this.renderRoot.querySelector(".toast");H&&U5()&&!H.matches(":popover-open")&&H.showPopover()}_renderToast(C){let{toast:H,leaving:V}=C,M=H.kind==="success"?b(E5,"icon mark"):H.kind==="error"?b(D5,"icon mark"):a;return o`<div class="toast ${H.kind}${V?" leaving":""}" popover=${U5()?"manual":a}
      @pointerenter=${this._holdPointer} @pointerleave=${this._releasePointer} @focusin=${this._holdFocus} @focusout=${this._releaseFocus}>
      ${M}
      <span class="message">${H.message}</span>
      ${H.actionLabel?o`<button class="text-button action" type="button" @click=${this._runAction}>${H.actionLabel}</button>`:a}
      <button class="icon-button dismiss" type="button" aria-label=${this.dismissLabel} @click=${this._dismiss}>${b(K1)}</button>
    </div>`}render(){let C=this._view;return o`<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this._announce}</div>${C?F5(C.toast.generation,this._renderToast(C)):a}`}};F.luName="toast";F.properties={dismissLabel:{type:String,attribute:"dismiss-label"},_view:{state:!0},_announce:{state:!0}};F.styles=[k,N,p`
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
    `];function G5(L,C){return L==="none"&&C==="coarse"?"touch":L==="hover"&&C==="fine"?"fine":"mixed"}function k1(L,C,H,V){return L>=C-(H?V:0)}function H0(L,C,H){if(C)return"rail";let V=f.hysteresis;return k1(L,f.wide,H==="tabs",V)?"tabs":k1(L,f.compact,H==="tabs"||H==="pills",V)?"pills":"bottom"}function Q5(L,C){let H=f.hysteresis,V=L.pointer==="touch",M=L.height<=f.short+(C?.short?H:0),e=L.viewportWidth??L.width,r=k1(e,f.wide,C?.profile==="smart",H),t=L.height>=f.smartMinHeight-(C?.profile==="smart"?H:0),i;return V&&M&&r&&t?i="smart":!k1(L.width,f.phone,C?.profile&&C.profile!=="phone",H)||V&&M?i="phone":V||!k1(L.width,f.wide,C?.profile==="desktop",H)?i="tablet":i="desktop",{profile:i,short:M,touch:V,nav:H0(L.width,M,C?.nav)}}function V0(){return O1(C1())}function L0(){if(typeof matchMedia!="function")return"mixed";let L=matchMedia("(hover: hover)").matches?"hover":matchMedia("(hover: none)").matches?"none":void 0,C=matchMedia("(pointer: fine)").matches?"fine":matchMedia("(pointer: coarse)").matches?"coarse":"none";return G5(L,C)}var X1=class{constructor(C,H={}){this.width=0,this.height=0,this.state={profile:"tablet",short:!1,touch:!1,nav:"pills"},this._resolved=!1,this._frame=0,this._refresh=()=>{this._apply(this._host.clientWidth)},this._host=C,this._card=H.mode==="card",this._onChange=H.onChange,C.addController(this)}hostConnected(){typeof ResizeObserver<"u"&&(this._observer=new ResizeObserver(()=>this._schedule()),this._observer.observe(this._host)),this._card||(window.addEventListener("resize",this._refresh),window.addEventListener("orientationchange",this._refresh)),this._apply(this._host.clientWidth)}hostDisconnected(){this._observer?.disconnect(),this._observer=void 0,this._frame&&window.cancelAnimationFrame(this._frame),this._frame=0,window.removeEventListener("resize",this._refresh),window.removeEventListener("orientationchange",this._refresh)}measure(){this._apply(this._host.clientWidth)}_schedule(){this._frame||(this._frame=window.requestAnimationFrame(()=>{this._frame=0,this._apply(this._host.clientWidth)}))}_apply(C){let H=Math.round(C);if(H<=0)return;let V=this.height,M=this._card?1e3:Math.round(window.innerHeight);!this._card&&this._resolved&&M<V&&V0()&&(M=V);let e=L0(),r=this._card?H:Math.round(window.innerWidth),t=Q5({width:H,height:M,viewportWidth:r,pointer:e},this._resolved?this.state:void 0),i=this.state;if(!(!this._resolved||Math.abs(H-this.width)>1||M!==this.height||t.profile!==i.profile||t.short!==i.short||t.touch!==i.touch||t.nav!==i.nav))return;this.width=H,this.height=M,this.state=t,this._resolved=!0;let d=this._host;d.setAttribute("data-lu-profile",t.profile),d.toggleAttribute("data-lu-short",t.short),d.toggleAttribute("data-lu-touch",t.touch),this._card?d.removeAttribute("data-lu-nav"):d.setAttribute("data-lu-nav",t.nav),d.requestUpdate(),this._onChange?.(t)}};var z5=p`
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
`;var E=class extends v{get panelWidth(){return this._profile?.width??0}get profile(){return this._profile?.state}constructor(){super(),this._profile=null,this._profileMode=null,this._stopPresses=null,this._onToast=C=>{let H=this.renderRoot.querySelector("[data-toast]");H&&(H.show(C.detail),C.preventDefault(),C.stopPropagation())},this.mode="card"}connectedCallback(){this._syncProfile(),super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this._stopPresses??=O5(this)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._stopPresses?.(),this._stopPresses=null}willUpdate(C){C.has("mode")&&this._syncProfile()}_syncProfile(){this._profile&&this._profileMode===this.mode||(this._profile&&(this._profile.hostDisconnected(),this.removeController(this._profile)),this._profile=new X1(this,{mode:this.mode==="panel"?"panel":"card",onChange:C=>{this.emit("lu-profile-change",C)}}),this._profileMode=this.mode)}render(){return I`<slot></slot><${this.luTag("toast")} data-toast></${this.luTag("toast")}>`}};E.luName="root";E.luDeps=[F];E.properties={mode:{type:String,reflect:!0}};E.styles=[z5,k,p`
    :host { display: block; container-type: inline-size; color: var(--lu-ink); font-family: var(--lu-font); }
  `];var w2=L=>L??a;function M0(){return{get top(){return(document.scrollingElement??document.documentElement).scrollTop},scrollTo(L){window.scrollTo({top:L,behavior:"instant"})},target:window,get element(){return document.scrollingElement??document.documentElement}}}function q5(L){let C=L;for(;C;){let H=C.luScroller;if(H&&C!==L)return H;C=C.parentNode??C.host??null}return M0()}var Y1=class{constructor(C,H){this.phase="closed",this._layer=null,this._reason="api",this._wanted={history:!1,layer:"sheet"},this._effects=C,this._push=H}open(C){this._wanted=C,this.phase==="closed"&&(this._effects.show(),this.phase="open",C.history&&this._push&&(this._layer=this._push(C.layer,H=>this._layerClosed(H))))}close(C){if(this.phase!=="open")return!1;this.phase="closing",this._reason=C,this._effects.setOpen(!1);let H=this._layer;return this._layer=null,H?.open&&H.close(C),this._effects.exit(C),!0}exited(){this.phase==="closing"&&(this.phase="closed",this._effects.closed(this._reason),this._effects.wantsOpen()&&this.open(this._wanted))}dispose(){let C=this._layer;this._layer=null,this.phase="closed",C?.open&&C.close("api")}_layerClosed(C){this._layer=null,this.close(C==="back"?"back":"api")}};function j5(L){return L.scale>1.01?0:Math.max(0,Math.round(L.innerHeight-L.height-L.offsetTop))}function T2(L,C){return!L&&C?"target":"container"}function X5(L,C){switch(L){case"ArrowDown":return{direction:1,unit:"line"};case"ArrowUp":return{direction:-1,unit:"line"};case"PageDown":return{direction:1,unit:"page"};case"PageUp":return{direction:-1,unit:"page"};case" ":return{direction:C?-1:1,unit:"page"};case"End":return{direction:1,unit:"edge"};case"Home":return{direction:-1,unit:"edge"};default:return null}}function Y5(L,C){let H=Math.max(0,C.scrollHeight-C.height),V=L.unit==="line"?40:L.unit==="page"?Math.round(C.height*.875):1/0;return Math.min(H,Math.max(0,C.top+L.direction*V))}var J5=L=>/Chrome\/\d/.test(L),e0=/^brightness\(\s*(\d*\.?\d+)\s*(%?)\s*\)$/i,K5=L=>!/^(none)?$/i.test(L.trim());function C3(L,C,H){let V=L.trim(),M=e0.exec(V),e=M?Number(M[1])/(M[2]?100:1):Number.NaN;return{dim:e>=0&&e<=1?Math.round((1-e)*1e4)/1e4:null,flatFrost:H&&K5(V)&&K5(C)}}var r0={"ha-control-slider":!0,"ha-slider":!0,"ha-control-switch":!0,"ha-control-circular-slider":!0,"ha-hs-color-picker":!0,"ha-map":!0,"lu-slider":!0},t0={"":!0,text:!0,search:!0,email:!0,url:!0,tel:!0,password:!0,number:!0},i0={button:!0,a:!0,input:!0,select:!0,textarea:!0,summary:!0};function a0(L){return L.scrollTop>0||L.noDrag||L.editable||L.tag==="textarea"||L.tag==="select"?!0:L.tag==="input"?L.inputType==="range"||t0[L.inputType]===!0:r0[L.tag]===!0||L.tag.endsWith("-lu-slider")}function P2(L,C){let H=!1,V=!1;for(let M of L){if(M.handle)return"handle";M.grab&&(H=!0),(M.noDrag||M.role==="menuitem"||i0[M.tag]===!0)&&(V=!0)}return C?H&&!V?"handle":L.some(a0)?"none":"swipe":"none"}function H3(L){return Math.max(.5,1-L/400)}var J1=class{constructor(){this.distance=0,this.via="handle",this._phase="idle",this._id=-1,this._x=0,this._y=0,this._threshold=S.handleDismiss,this._endedAt=-1/0}get active(){return this._phase!=="idle"}get dragging(){return this._phase==="drag"}begin(C,H,V,M){return M==="none"||this._phase==="drag"?"none":(this._id=C,M==="handle"?(this._engage(V,"handle",S.handleDismiss),"engaged"):(this._phase="candidate",this._x=H,this._y=V,"candidate"))}move(C,H,V){if(this._phase==="idle"||C!==this._id)return"none";if(this._phase==="candidate"){let M=H-this._x,e=V-this._y;return Math.abs(M)<S.slop&&Math.abs(e)<S.slop?"pending":e>=S.slop&&e>Math.abs(M)?(this._engage(V,"swipe",S.anywhereDismiss),"engaged"):(this._phase="idle","none")}return this.distance=Math.max(0,V-this._y),"drag"}end(C,H){if(C!==this._id)return"none";let V=this._phase==="drag";return this._phase="idle",V?((this.via==="swipe"||this.distance>=S.slop)&&(this._endedAt=H),this.distance>=this._threshold?"dismiss":"reset"):"none"}cancel(){let C=this._phase==="drag";return this._phase="idle",C}swallowsClick(C){return C-this._endedAt<=S.clickGuardMs}_engage(C,H,V){this._phase="drag",this._y=C,this._threshold=V,this.via=H,this.distance=0}};function V3(L,C){let H=[];for(let V of L){if(V===C)break;V instanceof Element&&H.push({tag:V.localName,role:V.getAttribute("role")??"",inputType:V instanceof HTMLInputElement?V.type:"",scrollTop:V.scrollTop,handle:V.hasAttribute("data-sheet-handle"),grab:V.hasAttribute("data-sheet-grab"),noDrag:V.hasAttribute("data-no-sheet-drag"),editable:V instanceof HTMLElement&&V.isContentEditable})}return H}var C2=class{constructor(C,H){this._model=new J1,this._panel=null,this._onTouchStart=V=>{let M=this._panel,e=V.changedTouches[0];if(!M||!e)return;if(V.touches.length>1){this._model.cancel()&&this._springBack();return}if(!this._options.enabled())return;let r=P2(V3(V.composedPath(),M),!0);this._model.begin(e.identifier,e.clientX,e.clientY,r)==="engaged"&&this._grab(M)},this._onTouchMove=V=>{let M=this._panel,e=V.changedTouches[0];if(!M||!e||!this._model.active)return;let r=this._model.move(e.identifier,e.clientX,e.clientY);r==="engaged"&&this._grab(M),!(r!=="engaged"&&r!=="drag")&&(V.cancelable&&V.preventDefault(),this._follow(M))},this._onTouchEnd=V=>{let M=V.changedTouches[0];M&&this._release(this._model.end(M.identifier,performance.now()))},this._onTouchCancel=()=>{this._model.cancel()&&this._springBack()},this._onPointerDown=V=>{let M=this._panel;if(!M||V.pointerType==="touch"||V.button!==0||!this._options.enabled())return;let e=P2(V3(V.composedPath(),M),!1);this._model.begin(V.pointerId,V.clientX,V.clientY,e)==="engaged"&&(V.preventDefault(),M.setPointerCapture(V.pointerId),this._grab(M))},this._onPointerMove=V=>{let M=this._panel;!M||V.pointerType==="touch"||this._model.move(V.pointerId,V.clientX,V.clientY)==="drag"&&this._follow(M)},this._onPointerUp=V=>{if(V.pointerType==="touch")return;let M=this._panel;M?.hasPointerCapture(V.pointerId)&&M.releasePointerCapture(V.pointerId),this._release(this._model.end(V.pointerId,performance.now()))},this._onPointerCancel=V=>{V.pointerType!=="touch"&&this._model.cancel()&&this._springBack()},this._onClick=V=>{this._model.swallowsClick(performance.now())&&(V.preventDefault(),V.stopPropagation())},this._host=C,this._options=H,C.addController(this)}hostConnected(){this._sync()}hostUpdated(){this._sync()}hostDisconnected(){this.abort(),this.clear(),this._detach()}abort(){this._model.cancel()}clear(){clearTimeout(this._resetTimer);let C=this._panel?.style;C&&(C.transform="",C.opacity="",C.transition="",C.willChange="")}_sync(){let C=this._options.panel();C!==this._panel&&(this._detach(),C&&this._attach(C))}_attach(C){this._panel=C,C.addEventListener("touchstart",this._onTouchStart,{passive:!0}),C.addEventListener("touchmove",this._onTouchMove,{passive:!1}),C.addEventListener("touchend",this._onTouchEnd),C.addEventListener("touchcancel",this._onTouchCancel),C.addEventListener("pointerdown",this._onPointerDown),C.addEventListener("pointermove",this._onPointerMove),C.addEventListener("pointerup",this._onPointerUp),C.addEventListener("pointercancel",this._onPointerCancel),C.addEventListener("click",this._onClick,!0)}_detach(){let C=this._panel;C&&(C.removeEventListener("touchstart",this._onTouchStart),C.removeEventListener("touchmove",this._onTouchMove),C.removeEventListener("touchend",this._onTouchEnd),C.removeEventListener("touchcancel",this._onTouchCancel),C.removeEventListener("pointerdown",this._onPointerDown),C.removeEventListener("pointermove",this._onPointerMove),C.removeEventListener("pointerup",this._onPointerUp),C.removeEventListener("pointercancel",this._onPointerCancel),C.removeEventListener("click",this._onClick,!0),this._panel=null)}_grab(C){clearTimeout(this._resetTimer),C.style.transition="none",C.style.willChange="transform, opacity"}_follow(C){let H=this._model.distance;C.style.transform=`translate3d(0, ${H}px, 0)`,C.style.opacity=String(H3(H))}_release(C){C==="dismiss"?this._options.onDismiss():C==="reset"&&this._springBack()}_springBack(){let C=this._panel;if(C){if(k5()){this.clear();return}C.style.transition=`transform ${S.resetMs}ms var(--lu-ease), opacity ${S.resetMs}ms var(--lu-ease)`,C.style.transform="translate3d(0, 0, 0)",C.style.opacity="1",this._resetTimer=setTimeout(()=>this.clear(),S.resetMs)}}};var e3=`(max-width: ${f.compact-.02}px)`,o0=`(min-width: ${f.wide}px), (min-width: ${f.compact}px) and (max-height: ${f.short}px)`,A0=120,d0=600,L3=!1,n0='input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], [role="listbox"], [role="combobox"], [role="menu"], [role="radiogroup"]',p0='button, a[href], summary, [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"]';function M3(L,C){if(L.scrollHeight<=L.clientHeight)return!1;let H=getComputedStyle(L).overflowY;return H!=="auto"&&H!=="scroll"?!1:C<0?L.scrollTop>0:L.scrollTop+L.clientHeight<L.scrollHeight-1}var D=class extends v{constructor(){super(),this._opener=null,this._scrimDown=!1,this._scrimUp=!1,this._exitToken=0,this._tracking=!1,this._inset=0,this._viewportFrame=0,this._haIntent="scrim",this._haClosedItself=!1,this._liftedAutofocus=[],this._scroller=null,this._lockedTop=0,this._themeWatch=null,this._onToast=C=>{if(this._lifecycle.phase!=="open")return;let H=this._toastHost;H&&(C.preventDefault(),C.stopPropagation(),H.show(C.detail))},this._onCancel=C=>{C.preventDefault(),this._lifecycle.close("escape")},this._onNativeClose=()=>{this._lifecycle.phase==="open"&&!this._dialog?.open&&this._lifecycle.close("api")},this._onScrimDown=C=>{this._scrimDown=C.target===C.currentTarget,this._scrimUp=!1},this._onScrimUp=C=>{this._scrimUp=C.target===C.currentTarget},this._onScrimClick=C=>{this._scrimDown&&this._scrimUp&&C.target===C.currentTarget&&this._lifecycle.close("scrim"),this._scrimDown=!1,this._scrimUp=!1},this._onWheel=C=>{if(C.ctrlKey||Math.abs(C.deltaX)>Math.abs(C.deltaY))return;let H=C.deltaY<0?-1:1;for(let V of C.composedPath()){if(V===C.currentTarget)break;if(V instanceof HTMLElement&&M3(V,H))return}C.preventDefault()},this._onKeydown=C=>{if(C.defaultPrevented||C.ctrlKey||C.metaKey||C.altKey)return;let H=X5(C.key,C.shiftKey);if(!H)return;let V=C.composedPath(),M=V[0];if(M instanceof Element&&(M.matches(n0)||C.key===" "&&M.matches(p0)))return;for(let r of V){if(r===C.currentTarget)break;if(r instanceof HTMLElement&&M3(r,H.direction))return}C.preventDefault();let e=this.renderRoot.querySelector(".body");e&&e.scrollTo({top:Y5(H,{top:e.scrollTop,height:e.clientHeight,scrollHeight:e.scrollHeight})})},this._onPageScroll=()=>{let C=this._scroller;C&&C.top!==this._lockedTop&&C.scrollTo(this._lockedTop)},this._onFooterSlot=C=>{this._hasFooter=C.target.assignedElements({flatten:!0}).length>0},this._onViewport=()=>{this._viewportFrame||(this._viewportFrame=requestAnimationFrame(()=>{this._viewportFrame=0;let C=window.visualViewport,H=this._dialog;if(!C||!H)return;let V=j5({innerHeight:window.innerHeight,height:C.height,offsetTop:C.offsetTop,scale:C.scale});if(V===this._inset)return;let M=V>this._inset;this._inset=V,H.style.setProperty("--lu-keyboard-inset",`${V}px`);let e=C1();M&&O1(e)&&e?.scrollIntoView({block:"nearest",inline:"nearest"})}))},this._noteHaIntent=C=>{C.type==="keydown"?C.key==="Escape"&&(this._haIntent="escape"):C.composedPath().some(H=>H instanceof Element&&H.getAttribute("data-dialog")==="close")&&(this._haIntent="button")},this._onHaOpened=C=>{if(C.target!==C.currentTarget)return;let H=this._liftedAutofocus.length>0||g2(),V=this._liftedAutofocus.length>0?this._liftedAutofocus:Array.from(this.querySelectorAll("[autofocus]"));this._restoreAutofocus(),T2(H,V.length>0)==="target"?V[0]?.focus({preventScroll:!0}):O1(C1())&&C1()?.blur()},this._onHaClosed=C=>{C.target===C.currentTarget&&(this._lifecycle.phase==="open"?(this._haClosedItself=!0,this._lifecycle.close(this._haIntent)):this._lifecycle.phase==="closing"&&(this._exitToken+=1,this._lifecycle.exited()))},this.open=!1,this.heading="",this.subheading="",this.closeLabel="Close",this.layer="sheet",this.history=!0,this.engine="auto",this._engine="native",this._haShown=!1,this._haOpen=!1,this._hasFooter=!1,this._lifecycle=new Y1({show:()=>this._present(),exit:C=>this._leave(C),closed:C=>this._finish(C),setOpen:C=>{this.open=C},wantsOpen:()=>this.open},_5),this._swipe=new C2(this,{panel:()=>this.renderRoot.querySelector(".panel"),enabled:()=>this._engine==="native"&&this._lifecycle.phase==="open"&&matchMedia(e3).matches,onDismiss:()=>{this._lifecycle.close("swipe")}})}connectedCallback(){super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this.hasUpdated&&this.open&&this._sync()}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._exitToken+=1,this._lifecycle.dispose(),this._reset()}show(){this.open=!0}close(C="api"){this._lifecycle.close(C)}updated(C){C.has("open")&&this._sync()}_sync(){if(!this.open){this._lifecycle.close("api");return}if(this._lifecycle.phase==="closed"){let C=this._pickEngine();if(C!==this._engine){this._engine=C,this.updateComplete.then(()=>this._sync());return}}this._lifecycle.open({history:this.history,layer:this.layer||"sheet"})}_pickEngine(){if(this.engine==="native")return"native";let C=customElements.get("ha-adaptive-dialog")!==void 0;return this.engine==="ha"&&!C&&!L3&&(L3=!0,console.warn(`lucent-ha: <lu-sheet engine="ha"> needs Home Assistant's <ha-adaptive-dialog>, which this page does not have. Using the native dialog.`)),C?"ha":"native"}get _dialog(){return this.renderRoot.querySelector("dialog")}_present(){this._opener=C1();let C=g2(),H=Array.from(this.querySelectorAll("[autofocus]"));if(C&&this._liftAutofocus(H),this._engine==="ha"){this._haClosedItself=!1,this._haIntent="scrim",this._haShown=!0,this._haOpen=!0,this._lockPage(!0);return}let V=this._dialog;if(!V)throw new Error("lucent-ha: a sheet was opened before it was rendered.");V.removeAttribute("data-leaving"),this._swipe.clear(),this._setLook(V);try{V.showModal()}finally{this._restoreAutofocus()}this.renderRoot.querySelector(".body")?.scrollTo({top:0}),((T2(C,H.length>0)==="target"?H[0]:void 0)??V).focus({preventScroll:!0}),this._trackViewport(!0),this._watchTheme(!0),this._lockPage(!0)}_setLook(C){let H=getComputedStyle(this),V=C3(H.getPropertyValue("--lu-scrim-blur"),H.getPropertyValue("--lu-sheet-blur"),J5(navigator.userAgent));C.toggleAttribute("data-dim",V.dim!==null),V.dim===null?C.style.removeProperty("--_dim"):C.style.setProperty("--_dim",String(V.dim)),C.toggleAttribute("data-flat-frost",V.flatFrost)}_watchTheme(C){if(!C){this._themeWatch?.disconnect(),this._themeWatch=null;return}this._themeWatch||(this._themeWatch=new MutationObserver(()=>{let H=this._dialog;H?.open&&this._setLook(H)}),this._themeWatch.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}_liftAutofocus(C){this._liftedAutofocus=C;for(let H of C)H.removeAttribute("autofocus")}_restoreAutofocus(){for(let C of this._liftedAutofocus)C.setAttribute("autofocus","");this._liftedAutofocus=[]}_leave(C){this._swipe.abort(),this._lockPage(!1);for(let e of this._toastHost?.takeAll()??[])r1(this,e);this._exitToken+=1;let H=this._exitToken,V=()=>{H===this._exitToken&&this._lifecycle.exited()};if(this._engine==="ha"){this._haOpen=!1,this._haClosedItself?queueMicrotask(V):this._exitTimer=setTimeout(V,d0);return}this._dialog?.setAttribute("data-leaving",C==="swipe"?"swipe":"");let M=Array.from(this.renderRoot.querySelectorAll(".scrim, .panel"),e=>e.getAnimations()).flat();this._exitTimer=setTimeout(V,z1.exit+A0),Promise.allSettled(M.map(e=>e.finished)).then(V)}_finish(C){this._reset();let H=this._opener;this._opener=null,H?.isConnected&&H.focus({preventScroll:!0}),this.emit("lu-close",{reason:C})}_reset(){clearTimeout(this._exitTimer),this._restoreAutofocus(),this._lockPage(!1),this._trackViewport(!1),this._watchTheme(!1),this._haShown=!1,this._haOpen=!1;let C=this._dialog;C&&(C.close(),C.removeAttribute("data-leaving")),this._swipe.clear()}get _toastHost(){return this.renderRoot.querySelector(".toasts")}_lockPage(C){if(C!==(this._scroller!==null)){if(C){let H=q5(this);this._scroller=H,this._lockedTop=H.top,H.target.addEventListener("scroll",this._onPageScroll,{passive:!0});return}this._scroller?.target.removeEventListener("scroll",this._onPageScroll),this._scroller=null}}_trackViewport(C){let H=window.visualViewport;if(!(!H||C===this._tracking)){if(this._tracking=C,C){H.addEventListener("resize",this._onViewport),H.addEventListener("scroll",this._onViewport),this._onViewport();return}H.removeEventListener("resize",this._onViewport),H.removeEventListener("scroll",this._onViewport),cancelAnimationFrame(this._viewportFrame),this._viewportFrame=0,this._inset=0,this._dialog?.style.removeProperty("--lu-keyboard-inset")}}_renderToasts(){return I`<${this.luTag("toast")} class="toasts"></${this.luTag("toast")}>`}_renderHa(){return I`<ha-adaptive-dialog .open=${this._haOpen} header-title=${this.heading} header-subtitle=${w2(this.subheading||void 0)}
      @opened=${this._onHaOpened} @closed=${this._onHaClosed} @keydown=${{handleEvent:this._noteHaIntent,capture:!0}} @click=${{handleEvent:this._noteHaIntent,capture:!0}}>
      <slot name="actions" slot="headerActionItems"></slot>
      <slot></slot>
      <slot name="footer" slot="footer"></slot>
      ${this._renderToasts()}
    </ha-adaptive-dialog>`}_renderNative(){return I`<dialog tabindex="-1" aria-modal="true" aria-labelledby=${w2(this.heading?"title":void 0)}
      @cancel=${this._onCancel} @close=${this._onNativeClose} @wheel=${this._onWheel} @keydown=${this._onKeydown}>
      <div class="dim" aria-hidden="true"></div>
      <div class="scrim" @pointerdown=${this._onScrimDown} @pointerup=${this._onScrimUp} @click=${this._onScrimClick}>
        <section class="panel${this._hasFooter?" has-footer":""}">
          <div class="grab" data-sheet-grab>
            <div class="handle" data-sheet-handle aria-hidden="true"></div>
            <header class="head">
              <div class="titles">
                ${this.heading?I`<h2 id="title">${this.heading}</h2>`:a}
                ${this.subheading?I`<p class="sub">${this.subheading}</p>`:a}
              </div>
              <div class="actions"><slot name="actions"></slot></div>
              <button class="icon-button close" type="button" aria-label=${this.closeLabel} @click=${()=>this._lifecycle.close("button")}>${b(K1)}</button>
            </header>
          </div>
          <div class="body"><slot></slot></div>
          <footer class="footer"><slot name="footer" @slotchange=${this._onFooterSlot}></slot></footer>
        </section>
      </div>
      ${this._renderToasts()}
    </dialog>`}render(){return this._engine==="ha"?this._haShown?this._renderHa():a:this._renderNative()}};D.luName="sheet";D.luDeps=[F];D.properties={open:{type:Boolean,reflect:!0},heading:{type:String},subheading:{type:String},closeLabel:{type:String,attribute:"close-label"},layer:{type:String},history:{converter:{fromAttribute:L=>L!=="false"}},engine:{type:String},_engine:{state:!0},_haShown:{state:!0},_haOpen:{state:!0},_hasFooter:{state:!0}};D.styles=[k,N,p`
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
      @media ${z(e3)} {
        .scrim { align-items: flex-end; padding: 0 0 var(--lu-keyboard-inset, 0px); }
        .panel { --_pad-bottom: var(--lu-safe-bottom, 0px); width: 100%; max-height: min(var(--lu-sheet-max, 90dvh), 100%); padding-inline: var(--lu-safe-left, 0px) var(--lu-safe-right, 0px); border-bottom-width: 0; border-radius: var(--lu-radius-sheet) var(--lu-radius-sheet) 0 0; }
        .handle { display: grid; }
        .head { padding-top: 0; }
      }

      /* Side pane (wide and short screens): full height, against the screen edge, rounded on the inner side. */
      @media ${z(o0)} {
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
      dialog[data-leaving="swipe"] .scrim, dialog[data-leaving="swipe"] .dim { animation-duration: ${z(`${S.dismissMs}ms`)}; }
      dialog[data-leaving="swipe"] .panel { animation: panel-swipe-out ${z(`${S.dismissMs}ms`)} var(--lu-ease-exit) both; }
      @media (prefers-reduced-motion: reduce) {
        dialog[data-leaving="swipe"] .panel { animation: panel-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      }
    `];var H2="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z";var B2="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z";var t1="M7,2V13H10V22L17,10H13L17,2H7Z";var V2="M8.5 4.5L5.4 9.5L8.5 14.7L5.2 20.5L3.4 19.6L6.1 14.7L3 9.5L6.7 3.6L8.5 4.5M14.7 4.4L11.6 9.5L14.7 14.5L11.4 20.3L9.6 19.4L12.3 14.5L9.2 9.5L12.9 3.5L14.7 4.4M21 4.4L17.9 9.5L21 14.5L17.7 20.3L15.9 19.4L18.6 14.5L15.5 9.5L19.2 3.5L21 4.4";var _2="M19,13H5V11H19V13Z";var R2="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";var i1="M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13";var F2="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z";var E2="M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z";var a1="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z";var H1="M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z";var m0={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg","-":"g"," ":""},s0={a:[1.3,0,4.4,1.5],g:[1.3,5.75,4.4,1.5],d:[1.3,11.5,4.4,1.5],f:[0,1.1,1.5,5],b:[5.5,1.1,1.5,5],e:[0,6.9,1.5,5],c:[5.5,6.9,1.5,5]};function D2(L,C,H,V,M,e=3){let r=L.padStart(C," ").slice(-C).split("");return s`<g transform="translate(${H} ${V}) scale(${M})">${r.map((t,i)=>{let A=m0[t]??"";return s`<g transform="translate(${i*(7+e)} 0)">${Object.entries(s0).map(([d,[n,l,m,g]])=>s`<rect class=${A.includes(d)?"led on":"led"} x=${n} y=${l} width=${m} height=${g} rx=".75"></rect>`)}</g>`})}</g>`}var G=140,$2="matrix(1 .5 -1 .5 150 150)",v0=[2,4,6,8,10,12,14];function r3(L){let{mode:C,energy:H,tempText:V,timeText:M,uid:e}=L,r=i=>`cm-${e}-${i}`,t=C==="heat"||C==="fast"||C==="sleep";return o`<svg class="art-svg" viewBox="2 88 342 220" role="presentation" focusable="false" preserveAspectRatio="xMidYMid meet" style=${`--e:${H.toFixed(3)}`}>
    <defs>
      <radialGradient id=${r("halo")} cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="var(--catmat-ember)" stop-opacity=".95"></stop>
        <stop offset=".55" stop-color="var(--catmat-ember)" stop-opacity=".32"></stop>
        <stop offset="1" stop-color="var(--catmat-ember)" stop-opacity="0"></stop>
      </radialGradient>
      <radialGradient id=${r("core")} cx="50%" cy="50%" r="62%">
        <stop offset="0" stop-color="var(--catmat-ember)" stop-opacity="1"></stop>
        <stop offset="1" stop-color="var(--catmat-ember)" stop-opacity=".45"></stop>
      </radialGradient>
      <radialGradient id=${r("ground")} cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="var(--catmat-shade)" stop-opacity=".5"></stop>
        <stop offset="1" stop-color="var(--catmat-shade)" stop-opacity="0"></stop>
      </radialGradient>
      <pattern id=${r("quilt")} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45 70 70)">
        <path class="quilt" d="M0 13Q4.5 4.5 13 0Q21.5 4.5 26 13Q21.5 21.5 13 26Q4.5 21.5 0 13Z"></path>
      </pattern>
      <linearGradient id=${r("fade")} gradientUnits="userSpaceOnUse" x1="0" y1="58" x2="0" y2="98">
        <stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="1" stop-color="#fff"></stop>
      </linearGradient>
      <mask id=${r("mains")} maskUnits="userSpaceOnUse" x="340" y="58" width="100" height="60"><rect x="340" y="58" width="100" height="60" fill=${`url(#${r("fade")})`}></rect></mask>
      <rect id=${r("plan")} width=${G} height=${G} rx="14"></rect>
    </defs>

    <ellipse class="ground" cx="150" cy="297" rx="148" ry="22" fill=${`url(#${r("ground")})`}></ellipse>
    <ellipse class="halo" cx="150" cy="212" rx="178" ry="106" fill=${`url(#${r("halo")})`}></ellipse>

    <g class="pad">
      ${v0.map(i=>s`<use class="wall" href=${`#${r("plan")}`} transform=${`translate(0 ${i}) ${$2}`}></use>`)}
      <use class="top" href=${`#${r("plan")}`} transform=${$2}></use>
      <g transform=${$2}>
        <rect width=${G} height=${G} rx="14" fill=${`url(#${r("quilt")})`}></rect>
        <rect class="tint" width=${G} height=${G} rx="14" fill=${`url(#${r("core")})`}></rect>
        <line class="zip" x1="82" y1="5.5" x2="124" y2="5.5"></line>
        <rect class="zip-pull" x="76" y="3" width="6" height="5" rx="1.5"></rect>
        <rect class="rim" x=".5" y=".5" width=${G-1} height=${G-1} rx="13.5"></rect>
      </g>
    </g>

    <g class="heat" aria-hidden="true">
      ${[[112,186,0],[150,172,1],[188,184,2]].map(([i,A,d])=>s`<g transform=${`translate(${i} ${A})`}><path class=${`wisp w${d}`} d="M0 0c7-9-7-18 0-27s-7-18 0-27"></path></g>`)}
    </g>

    <g class="cords">
      <path class="cord outer" d="M274 214C296 214 296 250 304 258S314 250 314 232"></path>
      <path class="rib outer" d="M274 214C296 214 296 250 304 258S314 250 314 232"></path>
    </g>

    <g class="cords" transform="translate(6 36.8) scale(.8)">
      <g mask=${`url(#${r("mains")})`}>
        <path class="cord" d="M385 100C385 84 394 74 394 56"></path>
        <path class="rib" d="M385 100C385 84 394 74 394 56"></path>
      </g>
    </g>

    <g class="controller" transform="translate(6 36.8) scale(.8)">
      <rect class="strain" x="378" y="88" width="14" height="14" rx="4"></rect>
      <rect class="strain" x="378" y="232" width="14" height="12" rx="4"></rect>
      <rect class="body" x="356" y="96" width="58" height="142" rx="18"></rect>
      <rect class="glass" x="364" y="106" width="42" height="50" rx="6"></rect>
      <g class="digits">
        ${D2(V,3,377,111,.98)}
        ${D2(M,2,391,131,.98)}
        <circle class=${`lamp${t?" on":""}`} cx="371" cy="150" r="2.2"></circle>
        <path class=${`wifi${t?" on":""}`} d="M366.5 138.2a6.4 6.4 0 0 1 9 0M368.4 140.4a3.7 3.7 0 0 1 5.2 0" fill="none"></path>
        <circle class=${`wifi-dot${t?" on":""}`} cx="371" cy="142.6" r=".95"></circle>
      </g>
      <circle class="key" cx="372" cy="173" r="8"></circle>
      <circle class="key" cx="398" cy="173" r="8"></circle>
      <path class=${`key-glyph${C==="sleep"?" on":""}`} transform="translate(366.5 167.5) scale(.46)" d=${a1}></path>
      <path class=${`key-glyph${C==="fast"?" on":""}`} transform="translate(392.5 167.5) scale(.46)" d=${t1}></path>
      <rect class="key" x="370" y="187" width="30" height="11" rx="4"></rect>
      <rect class="key" x="370" y="202" width="30" height="11" rx="4"></rect>
      <rect class="key" x="370" y="217" width="30" height="13" rx="4.5"></rect>
      <path class=${`key-glyph${C==="off"||C==="offline"?"":" on"}`} transform="translate(379 218.8) scale(.5)" d=${i1}></path>
    </g>

    ${C==="offline"?s`<g class="offline-badge"><circle cx="150" cy="212" r="34"></circle><path transform="translate(126 188) scale(2)" d=${H1}></path></g>`:null}
  </svg>`}var i3=["fast_heat","sleep_mode","timer","timer_remaining","schedule","schedule_start","schedule_duration","schedule_repeat","sleep_stage_1","sleep_stage_2","sleep_stage_3","sleep_stage_4","display_unit","connected","refresh"];function a3(L,C){let H=L.entities,V=H?.[C]?.device_id;if(!H||!V)return;let M={};for(let[e,r]of Object.entries(H)){if(!r||r.device_id!==V||!r.translation_key)continue;let t=i3.includes(r.translation_key)?r.translation_key:void 0;t&&(M[t]=e)}return{climate:C,deviceId:V,entities:M}}function o3(L){return Object.values(L.entities??{}).filter(C=>!!C&&C.platform==="catmat"&&C.translation_key==="mat"&&C.entity_id.startsWith("climate.")).map(C=>C.entity_id).sort()}function o1(L){return L.config?.unit_system?.temperature==="\xB0F"?"\xB0F":"\xB0C"}function y(L,C){return C==="\xB0F"?Math.round(L*9/5+32):L}function t3(L,C){return Math.round(C==="\xB0F"?(L-32)*5/9:L)}function x0(L,C){return Math.round(C==="\xB0F"?(L-32)*5/9:L)}function L2(L,C=55){return Math.min(C,Math.max(27,Math.round(L)))}function A3(L){return(L2(L)-27)/28}function d3(L,C){return L==null?"\u2013":`${y(L,C)}${C}`}function n3(L){let C=Math.max(0,Math.round(L)),H=Math.floor(C/60),V=C%60;return H===0?`${V} min`:V===0?`${H} h`:`${H} h ${V} min`}var u0=new Set(["unavailable","unknown",""]);function y1(L){if(L==null||L==="")return null;let C=Number(L);return Number.isFinite(C)?C:null}function p3(L,C){let H=L.states,V=o1(L),M=H[C.climate],e=Z=>{let h=C.entities[Z],$=h?H[h]:void 0;return $&&!u0.has($.state)?$:void 0},r=Object.fromEntries(i3.map(Z=>[Z,!!C.entities[Z]])),t=C.entities.connected?H[C.entities.connected]:void 0,i=!!M&&M.state!=="unavailable"&&!(t&&t.state!=="on"),A={online:!1,power:null,heating:null,targetC:null,measuredC:null,fast:null,sleep:null,timerH:null,remainingMin:null,schedule:null,scheduleStart:null,scheduleDuration:null,scheduleRepeat:null,stages:[null,null,null,null],displayUnit:null,has:r};if(!i||!M)return A;let d=M.attributes,n=y1(d.temperature),l=y1(d.current_temperature),m=Z=>{let h=e(Z);return h?h.state==="on":null},g=Z=>{let h=y1(e(Z)?.state);return h===null?null:Math.round(h)},l1=["sleep_stage_1","sleep_stage_2","sleep_stage_3","sleep_stage_4"].map(Z=>{let h=e(Z),$=h?y1(h.state):null;return $===null?null:x0($,h?.attributes.unit_of_measurement)}),B=e("schedule_repeat")?.state,Q=e("display_unit")?.state,O=e("schedule_start")?.state,a2=y1(e("timer_remaining")?.state);return{online:!0,power:M.state==="heat"?!0:M.state==="off"?!1:null,heating:d.hvac_action==="heating"?!0:d.hvac_action==="off"||d.hvac_action==="idle"?!1:null,targetC:n===null?null:L2(t3(n,V)),measuredC:l===null?null:t3(l,V),fast:m("fast_heat"),sleep:m("sleep_mode"),timerH:g("timer"),remainingMin:a2,schedule:m("schedule"),scheduleStart:O&&/^\d{1,2}:\d{2}/.test(O)?O.slice(0,5).padStart(5,"0"):null,scheduleDuration:g("schedule_duration"),scheduleRepeat:B==="once"||B==="daily"?B:null,stages:l1,displayUnit:Q==="celsius"||Q==="fahrenheit"?Q:null,has:r}}function l3(L){return L.online?L.power?L.fast?"fast":L.sleep?"sleep":"heat":"off":"offline"}function m3(L,C){return L.displayUnit==="celsius"?"\xB0C":L.displayUnit==="fahrenheit"?"\xB0F":C}function s3(L,C){return C==="\xB0F"?Math.round(L*9/5+32):L}var Z0=["sleep_stage_1","sleep_stage_2","sleep_stage_3","sleep_stage_4"];function v3(L,C){if(!L.online)return L;let H=(V,M)=>C.resolve(V,M);return{...L,power:H("power",L.power),targetC:H("targetC",L.targetC),fast:H("fast",L.fast),sleep:H("sleep",L.sleep),timerH:H("timerH",L.timerH),schedule:H("schedule",L.schedule),scheduleStart:H("scheduleStart",L.scheduleStart),scheduleDuration:H("scheduleDuration",L.scheduleDuration),scheduleRepeat:H("scheduleRepeat",L.scheduleRepeat),stages:L.stages.map((V,M)=>H(`stage${M}`,V)),displayUnit:H("displayUnit",L.displayUnit)}}function T(L,C){let H=L.entities[C];if(!H)throw new Error(`The mat has no ${C} entity.`);return H}function x3(L,C,H,V){let M=e=>L.callService("switch",V?"turn_on":"turn_off",{entity_id:e});switch(H){case"power":return L.callService("climate","set_hvac_mode",{entity_id:C.climate,hvac_mode:V?"heat":"off"});case"targetC":return L.callService("climate","set_temperature",{entity_id:C.climate,temperature:y(Number(V),o1(L))});case"fast":return M(T(C,"fast_heat"));case"sleep":return M(T(C,"sleep_mode"));case"schedule":return M(T(C,"schedule"));case"timerH":return L.callService("number","set_value",{entity_id:T(C,"timer"),value:V});case"scheduleDuration":return L.callService("number","set_value",{entity_id:T(C,"schedule_duration"),value:V});case"scheduleStart":return L.callService("time","set_value",{entity_id:T(C,"schedule_start"),time:`${V}:00`});case"scheduleRepeat":return L.callService("select","select_option",{entity_id:T(C,"schedule_repeat"),option:V});case"displayUnit":return L.callService("select","select_option",{entity_id:T(C,"display_unit"),option:V});case"stage0":case"stage1":case"stage2":case"stage3":{let e=T(C,Z0[Number(H.slice(5))]),r=L.states[e]?.attributes.unit_of_measurement;return L.callService("number","set_value",{entity_id:e,value:s3(Number(V),r)})}}}function u3(L,C){return L.callService("button","press",{entity_id:T(C,"refresh")})}var M2=240,w1=182,Z3=120,N2=112,T1=92,c3=150,e2=240,c0=L=>L*Math.PI/180,V1=(L,C)=>{let H=c0(c3+e2*L);return[Z3+C*Math.cos(H),N2+C*Math.sin(H)]},x=L=>L.toFixed(2);function A1(L,C){let[H,V]=V1(L,T1),[M,e]=V1(C,T1),r=(C-L)*e2>180?1:0;return`M${x(H)} ${x(V)}A${T1} ${T1} 0 ${r} 1 ${x(M)} ${x(e)}`}var d1=L=>Math.min(1,Math.max(0,(L-27)/28)),n1=class extends c{constructor(){super();this._down=H=>{this.disabled||H.button!==0||(H.currentTarget.setPointerCapture(H.pointerId),this._dragging=!0,H.preventDefault())};this._move=H=>{this._dragging&&this._choose(this._degreeAt(H))};this._up=H=>{this._dragging&&(this._dragging=!1,H.currentTarget.releasePointerCapture?.(H.pointerId))};this._tap=H=>{this.disabled||this._choose(this._degreeAt(H))};this._key=H=>{if(this.disabled||this.value===null)return;let V=H.key==="ArrowUp"||H.key==="ArrowRight"?1:H.key==="ArrowDown"||H.key==="ArrowLeft"?-1:H.key==="PageUp"?5:H.key==="PageDown"?-5:0,M=null;V!==0?M=Math.min(55,Math.max(27,this.value+V)):H.key==="Home"?M=27:H.key==="End"&&(M=55),M!==null&&(H.preventDefault(),this._choose(M))};this.value=null,this.measured=null,this.unit="\xB0C",this.power=!1,this.disabled=!1,this.pending=!1,this.caption="",this._dragging=!1}_svg(){return this.renderRoot.querySelector("svg")}_degreeAt(H){let V=this._svg()?.getBoundingClientRect();if(!V||V.width===0)return null;let M=(H.clientX-V.left)/V.width*M2-Z3,e=(H.clientY-V.top)/V.height*w1-N2,t=((Math.atan2(e,M)*180/Math.PI-c3)%360+360)%360,i;return t<=e2?i=t/e2:i=(this.value===null?0:d1(this.value))>.5?1:0,Math.round(27+i*28)}_choose(H){H===null||H===this.value||this.dispatchEvent(new CustomEvent("catmat-dial-change",{detail:{value:H},bubbles:!0,composed:!0}))}willUpdate(H){}render(){let H=this.value,V=H!==null,M=V?d1(H):0,e=this.measured,r=V&&e!==null?Math.min(M,d1(e)):M,t=V&&e!==null&&e<H,i=V&&this.power&&(!t||e>=27),A=[],d=[];for(let Z=27;Z<=55;Z++){let h=d1(Z),[$,g3]=V1(h,77),[O3,b3]=V1(h,Z%5===0?84:81);(V&&this.power&&Z<=H?A:d).push(`M${x($)} ${x(g3)}L${x(O3)} ${x(b3)}`)}let[n,l]=V1(M,T1),[m,g]=V1(d1(e??27),74),[l1,B]=V1(d1(e??27),104),Q=V&&e!==null&&e>=27&&e<=55&&Math.abs(e-H)>=1.5,O=V?String(y(H,this.unit)):"\u2013",a2=this.unit==="\xB0F"?"Fahrenheit":"Celsius";return o`<div class=${`dial${this.power&&V?" on":""}${this.disabled?" disabled":""}`}>
      <div class="gauge">
        <svg viewBox=${`0 0 ${M2} ${w1}`} role="presentation" focusable="false">
          <path class="track" d=${A1(0,1)}></path>
          ${V&&this.power?t?s`${e>=27?s`<path class="fill" d=${A1(0,r)}></path>`:null}<path class="fill soft" d=${A1(r,M)}></path>`:s`<path class="fill" d=${A1(0,M)}></path>`:V?s`<path class="fill idle" d=${A1(0,M)}></path>`:null}
          <path class="tick" d=${d.join("")}></path>
          <path class="tick lit" d=${A.join("")}></path>
          ${Q&&i?s`<path class="marker" d=${`M${x(m)} ${x(g)}L${x(l1)} ${x(B)}`}></path>`:null}
          <path class="hit" d=${A1(0,1)} @click=${this._tap}></path>
          ${V?s`
            ${this.pending?s`<circle class="pending" cx=${x(n)} cy=${x(l)} r="21"></circle>`:null}
            <circle class="thumb" cx=${x(n)} cy=${x(l)} r="13"></circle>
            <circle class="thumb-dot" cx=${x(n)} cy=${x(l)} r="3.4"></circle>`:null}
        </svg>
        ${V?o`<div class="grip" role="slider" tabindex=${this.disabled?-1:0} aria-label="Target temperature"
            aria-valuemin=${27} aria-valuemax=${55} aria-valuenow=${H} aria-valuetext=${`${O} degrees ${a2}`}
            aria-disabled=${this.disabled?"true":"false"}
            style=${`left:${n/M2*100}%;top:${l/w1*100}%`}
            @pointerdown=${this._down} @pointermove=${this._move} @pointerup=${this._up} @pointercancel=${this._up} @keydown=${this._key}></div>`:null}
        <div class="hero" aria-hidden=${V?"true":"false"}>
          <div class="number"><span class="digits">${O}</span>${V?o`<span class="unit">${this.unit}</span>`:null}</div>
          ${this.caption?o`<div class="caption">${this.caption}</div>`:null}
        </div>
      </div>
      <div class="controls"><slot name="controls"></slot></div>
    </div>`}};n1.properties={value:{type:Number},measured:{attribute:!1},unit:{type:String},power:{type:Boolean},disabled:{type:Boolean,reflect:!0},pending:{type:Boolean},caption:{type:String},_dragging:{state:!0}},n1.styles=p`
    :host { display: block; }
    .dial { width: min(100%, 288px); margin-inline: auto; container-type: inline-size; }
    .gauge { position: relative; aspect-ratio: ${M2} / ${w1}; }
    svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .track, .fill, .tick, .marker, .hit { fill: none; stroke-linecap: round; }
    .track { stroke: var(--lu-track-off); stroke-width: 10; }
    .fill { stroke: var(--catmat-arc); stroke-width: 10; }
    .fill.soft { stroke: var(--catmat-arc); stroke-opacity: .34; }
    .fill.idle { stroke: color-mix(in srgb, var(--lu-ink) 38%, transparent); }
    .tick { stroke: color-mix(in srgb, var(--lu-ink) 28%, transparent); stroke-width: 1.6; }
    .tick.lit { stroke: var(--catmat-arc); }
    .marker { stroke: var(--lu-ink); stroke-width: 3; }
    .hit { stroke: transparent; stroke-width: 34; cursor: pointer; pointer-events: stroke; }
    .disabled .hit { cursor: default; pointer-events: none; }
    .thumb { fill: var(--lu-card, var(--card-background-color)); stroke: var(--lu-ink-2); stroke-width: 3; }
    .on .thumb { stroke: var(--catmat-arc); }
    .thumb-dot { fill: var(--lu-ink-2); }
    .on .thumb-dot { fill: var(--catmat-arc); }
    .pending { fill: none; stroke: var(--catmat-arc); stroke-width: 2; stroke-dasharray: 3 5; opacity: .75; transform-box: fill-box; transform-origin: center; animation: spin 2.4s linear infinite; }
    .grip { position: absolute; width: var(--lu-target, 48px); height: var(--lu-target, 48px); margin: calc(var(--lu-target, 48px) / -2) 0 0 calc(var(--lu-target, 48px) / -2); border-radius: 50%; touch-action: none; cursor: grab; outline: none; }
    .grip:active { cursor: grabbing; }
    .grip:focus-visible { box-shadow: var(--lu-focus-ring, 0 0 0 2px var(--lu-ink)); background: var(--lu-focus-wash, transparent); }
    .grip[aria-disabled="true"] { cursor: default; }
    .hero { position: absolute; left: 50%; top: ${N2/w1*100-1}%; transform: translate(-50%, -50%); text-align: center; pointer-events: none; width: 62%; }
    .number { display: flex; justify-content: center; align-items: flex-start; line-height: 1; color: var(--lu-ink); }
    .digits { font-size: clamp(40px, 21cqi, 64px); font-weight: 500; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
    .unit { font-size: clamp(15px, 7cqi, 22px); font-weight: 500; margin: .32em 0 0 .12em; color: var(--lu-ink-2); }
    .dial:not(.on) .digits { color: var(--lu-ink-2); }
    .disabled .digits { color: var(--lu-ink-3); }
    .caption { margin-top: 6px; font-size: var(--lu-type-label, 14px); line-height: 1.3; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; }
    .controls { position: relative; margin-top: -26px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .pending { animation: none; } }
  `;var r2=class{constructor(C=()=>performance.now(),H=3e3){this.entries=new Map;this.now=C,this.ttl=H}edit(C,H){this.entries.set(C,{value:H,sent:!1,expires:1/0})}send(C,H){this.entries.set(C,{value:H,sent:!0,expires:this.now()+this.ttl})}resolve(C,H){let V=this.entries.get(C);return V?V.sent&&(V.value===H||this.now()>=V.expires)?(this.entries.delete(C),H):V.value:H}drop(C){this.entries.delete(C)}get waiting(){return[...this.entries.values()].some(C=>C.sent)}nextExpiry(){let C;for(let H of this.entries.values())H.sent&&(C===void 0||H.expires<C)&&(C=H.expires);return C===void 0?void 0:Math.max(0,C-this.now())}get size(){return this.entries.size}};var S3=p`
  :host { display: block; }
  ha-card { display: block; }
  .card, .settings {
    --catmat-ember: var(--state-climate-heat-color, #ff8100);
    --catmat-arc: color-mix(in srgb, var(--catmat-ember) 62%, #000);
    --catmat-on-arc: #fff;
    --lu-accent: var(--catmat-arc);
    --lu-accent-ink: var(--catmat-on-arc);
    --lu-accent-soft: color-mix(in srgb, var(--catmat-arc) 16%, transparent);
    --catmat-shade: #000;
  }
  .card {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "head" "art" "notice" "dial" "modes" "timer";
    gap: var(--lu-space-4);
    padding: var(--lu-space-5);
    color: var(--lu-ink);
    font-family: var(--lu-font);
  }
  catmat-lu-root[data-scheme="dark"] .card, .settings[data-scheme="dark"] { --catmat-arc: var(--catmat-ember); --catmat-on-arc: #1d0f00; color-scheme: dark; }
  .settings[data-scheme="light"] { color-scheme: light; }
  catmat-lu-root[data-scheme="light"] .card { color-scheme: light; }

  .head { grid-area: head; display: flex; align-items: flex-start; justify-content: space-between; gap: var(--lu-space-3); min-width: 0; }
  .titles { min-width: 0; }
  .name { margin: 0; font-size: 1.25rem; line-height: 1.25; font-weight: 600; overflow-wrap: anywhere; }
  .status { margin: var(--lu-space-1) 0 0; display: flex; align-items: center; gap: var(--lu-space-2); font-size: var(--lu-type-label); line-height: 1.3; color: var(--lu-ink-2); min-height: 20px; }
  .glyph { width: 1.3em; height: 1.3em; min-width: 18px; min-height: 18px; flex: none; fill: currentColor; }
  .glyph.live { color: var(--catmat-arc); }
  .sending { width: 14px; height: 14px; flex: none; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--catmat-arc) 30%, transparent); border-top-color: var(--catmat-arc); animation: spin 900ms linear infinite; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  .art { grid-area: art; display: grid; place-items: center; min-width: 0; }
  .art-svg { width: 100%; max-height: 176px; aspect-ratio: 342 / 220; overflow: visible; display: block; }

  .notice { grid-area: notice; display: flex; align-items: flex-start; gap: var(--lu-space-3); padding: var(--lu-space-3) var(--lu-space-4); border-radius: var(--lu-radius-row); background: var(--lu-material-control); color: var(--lu-ink); }
  .notice p { margin: 0; font-size: var(--lu-type-body); line-height: 1.4; }
  .notice .glyph { width: 1.4em; height: 1.4em; min-width: 22px; min-height: 22px; margin-top: 1px; color: var(--lu-danger); }

  .dial { grid-area: dial; margin-top: calc(var(--lu-space-2) * -1); }
  .dial-controls { display: flex; align-items: center; justify-content: space-between; padding-inline: calc(16.7% - 24px); }
  .dial-controls .power { --lu-target: 56px; }

  .modes { grid-area: modes; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-3); }
  .tile { display: flex; align-items: center; gap: var(--lu-space-3); min-height: 56px; box-sizing: border-box; padding: var(--lu-space-2) var(--lu-space-3); font: inherit; font-size: var(--lu-type-body); color: var(--lu-ink); text-align: start;
    background: var(--lu-material-control); border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-tile); cursor: pointer; transition: background var(--lu-motion-label) var(--lu-ease), border-color var(--lu-motion-label) var(--lu-ease); }
  .tile:hover:not(:disabled) { background: var(--lu-material-hover-wash); }
  .tile:active:not(:disabled) { background: var(--lu-material-press-wash); }
  .tile:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  .tile:disabled { opacity: var(--lu-material-disabled-opacity); cursor: default; }
  .tile .glyph { width: 24px; height: 24px; min-width: 0; min-height: 0; color: var(--lu-ink-2); }
  .tile-label { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .tile-icon { position: relative; flex: none; display: grid; }
  .tile .badge { position: absolute; right: -6px; bottom: -6px; width: 14px; height: 14px; opacity: 0; transition: opacity var(--lu-motion-label) var(--lu-ease); }
  .tile .badge circle { fill: var(--catmat-arc); }
  .tile .badge path { fill: var(--catmat-on-arc); }
  .tile[aria-pressed="true"] { background: var(--lu-accent-soft); border-color: var(--catmat-arc); }
  .tile[aria-pressed="true"] .glyph { color: var(--catmat-arc); }
  .tile[aria-pressed="true"] .badge { opacity: 1; }

  .timer { grid-area: timer; display: grid; gap: var(--lu-space-2); }
  .left { margin: 0; display: flex; align-items: center; gap: var(--lu-space-2); font-size: var(--lu-type-label); color: var(--lu-ink-2); font-variant-numeric: tabular-nums; }

  .message { display: flex; align-items: center; gap: var(--lu-space-3); grid-template-areas: none; }
  .message p { margin: 0; color: var(--lu-ink-2); }

  /* The sheet content */
  .settings { display: grid; gap: var(--lu-space-5); color: var(--lu-ink); font-family: var(--lu-font); padding-block-end: var(--lu-space-2); }
  .group { display: grid; gap: var(--lu-space-3); }
  .group-head { display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-3); min-height: var(--lu-target); }
  h3 { margin: 0; font-size: var(--lu-type-body); font-weight: 600; line-height: 1.3; }
  .field { display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-3); min-height: var(--lu-target); font-size: var(--lu-type-body); }
  input[type="time"] { box-sizing: border-box; min-height: var(--lu-target); padding: 0 var(--lu-space-3); font: inherit; font-variant-numeric: tabular-nums; color: var(--lu-ink); background: var(--lu-material-control);
    border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); }
  input[type="time"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  input[type="time"]:disabled { opacity: var(--lu-material-disabled-opacity); }
  .switch { position: relative; flex: none; width: 56px; height: 32px; padding: 0; border-radius: 16px; cursor: pointer; background: var(--lu-material-control); border: 1px solid var(--lu-track-readable); transition: background var(--lu-motion-label) var(--lu-ease); }
  .switch::before { content: ""; position: absolute; inset: -8px -0px; }
  .switch:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  .switch:disabled { opacity: var(--lu-material-disabled-opacity); cursor: default; }
  .switch .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--lu-ink-2); color: transparent; transition: transform var(--lu-motion-label) var(--lu-ease); }
  .switch .knob svg { width: 16px; height: 16px; fill: currentColor; }
  .switch[aria-checked="true"] { background: var(--catmat-arc); border-color: var(--catmat-arc); }
  .switch[aria-checked="true"] .knob { transform: translateX(24px); background: var(--catmat-on-arc); color: var(--catmat-arc); }

  @keyframes spin { to { transform: rotate(360deg); } }

  /* ---- the drawing ---- */
  .card {
    --catmat-pad: color-mix(in srgb, var(--lu-ink) 13%, var(--lu-canvas));
    --catmat-wall: color-mix(in srgb, var(--lu-ink) 22%, var(--lu-canvas));
    --catmat-pad-edge: color-mix(in srgb, var(--lu-ink) 46%, transparent);
    --catmat-quilt: color-mix(in srgb, var(--lu-ink) 24%, transparent);
    --catmat-body: #15171a;
    --catmat-glass: #07080a;
    --catmat-key: #2b2e33;
    --catmat-key-edge: #3b3f46;
    --catmat-cord: #202226;
    --catmat-rib: #4a4e56;
  }
  .art-svg .ground { opacity: .55; }
  .art-svg .pad .wall { fill: var(--catmat-wall); stroke: var(--catmat-wall); stroke-width: .5; }
  .art-svg .pad .top { fill: var(--catmat-pad); }
  .art-svg .quilt { fill: none; stroke: var(--catmat-quilt); stroke-width: .9; }
  .art-svg .rim { fill: none; stroke: var(--catmat-pad-edge); stroke-width: 1; vector-effect: non-scaling-stroke; }
  .art-svg .zip { stroke: var(--catmat-pad-edge); stroke-width: 1.6; stroke-dasharray: 1.4 1.4; }
  .art-svg .zip-pull { fill: var(--catmat-pad-edge); }
  .art-svg .tint { opacity: calc(var(--e, 0) * .5); transition: opacity 700ms var(--lu-ease); mix-blend-mode: normal; }
  .art-svg .halo { opacity: calc(var(--e, 0) * .42); transition: opacity 700ms var(--lu-ease); transform-origin: 150px 212px; }
  .art-svg .wisp { fill: none; stroke: var(--catmat-ember); stroke-width: 2.4; stroke-linecap: round; opacity: 0; }
  .art-svg .cord { fill: none; stroke: var(--catmat-cord); stroke-width: 6; stroke-linecap: round; }
  .art-svg .cord.outer, .art-svg .rib.outer { stroke-width: 5; }
  .art-svg .rib { fill: none; stroke: var(--catmat-rib); stroke-width: 6; stroke-linecap: butt; stroke-dasharray: 1.2 3; opacity: .85; }
  .art-svg .controller .body, .art-svg .controller .strain { fill: var(--catmat-body); stroke: color-mix(in srgb, var(--lu-ink) 40%, transparent); stroke-width: 1; }
  .art-svg .controller .glass { fill: var(--catmat-glass); }
  .art-svg .controller .key { fill: var(--catmat-key); stroke: var(--catmat-key-edge); stroke-width: .8; }
  .art-svg .key-glyph { fill: #9ca0a8; }
  .art-svg .key-glyph.on { fill: var(--catmat-ember); }
  .art-svg .led { fill: var(--catmat-ember); opacity: .13; }
  .art-svg .led.on { opacity: 1; }
  .art-svg .lamp { fill: #3c3f44; }
  .art-svg .lamp.on { fill: var(--catmat-ember); }
  .art-svg .wifi { stroke: #5a5e66; stroke-width: 1.2; stroke-linecap: round; }
  .art-svg .wifi.on { stroke: var(--catmat-ember); }
  .art-svg .wifi-dot { fill: #5a5e66; }
  .art-svg .wifi-dot.on { fill: var(--catmat-ember); }
  .art-svg .offline-badge circle { fill: var(--lu-canvas); stroke: var(--lu-edge-raised); stroke-width: 1; }
  .art-svg .offline-badge path { fill: var(--lu-ink-2); }
  [data-mode="offline"] .art-svg .pad, [data-mode="offline"] .art-svg .cords, [data-mode="offline"] .art-svg .controller { filter: grayscale(1); opacity: .55; }

  /* Heat shimmer: three thin ribbons rise from the pad. One authored moment: they exist only while the mat is on. */
  [data-mode="heat"] .art-svg .wisp, [data-mode="fast"] .art-svg .wisp, [data-mode="sleep"] .art-svg .wisp { animation: rise 4s var(--lu-ease) infinite; }
  .art-svg .wisp.w1 { animation-delay: -1.4s; }
  .art-svg .wisp.w2 { animation-delay: -2.7s; }
  [data-mode="fast"] .art-svg .wisp { animation-duration: 2.2s; stroke-width: 2.8; }
  [data-mode="sleep"] .art-svg .wisp { animation-duration: 9s; stroke-width: 2; }
  [data-mode="fast"] .art-svg .halo { animation: pulse 1.8s ease-in-out infinite; }
  [data-mode="sleep"] .art-svg .halo { animation: breathe 7s ease-in-out infinite; }
  [data-paused] .art-svg .wisp, [data-paused] .art-svg .halo { animation-play-state: paused; }
  @keyframes rise { 0% { transform: translate(var(--x, 0), 16px); opacity: 0; } 22% { opacity: calc(.25 + var(--e, 0) * .6); } 100% { transform: translate(var(--x, 0), -36px); opacity: 0; } }
  @keyframes pulse { 0%, 100% { opacity: calc(var(--e, 0) * .42); transform: scale(1); } 50% { opacity: calc(var(--e, 0) * .6); transform: scale(1.06); } }
  @keyframes breathe { 0%, 100% { opacity: calc(var(--e, 0) * .3); } 50% { opacity: calc(var(--e, 0) * .5); } }

  @media (prefers-reduced-motion: reduce) {
    .sending { animation: none; border-top-color: color-mix(in srgb, var(--catmat-arc) 30%, transparent); background: var(--catmat-arc); }
    [data-mode] .art-svg .wisp, [data-mode] .art-svg .halo { animation: none; }
    [data-mode="heat"] .art-svg .wisp, [data-mode="fast"] .art-svg .wisp, [data-mode="sleep"] .art-svg .wisp { opacity: calc(.18 + var(--e, 0) * .35); }
    .art-svg .tint, .art-svg .halo, .switch, .switch .knob, .tile { transition-duration: var(--lu-motion-reduce); }
  }

  @container (min-width: 600px) {
    .card { grid-template-columns: minmax(0, .8fr) minmax(0, 1fr); grid-template-areas: "art head" "art notice" "art dial" "art modes" "art timer"; column-gap: var(--lu-space-7); align-content: center; padding: var(--lu-space-6); }
    .art { align-self: center; }
    .art-svg { max-height: none; }
  }
`;var P1=400,h0=350,f0=0,g0={off:{glyph:i1,text:"Off"},heat:{glyph:V2,text:"Heating"},fast:{glyph:t1,text:"Fast heat"},sleep:{glyph:a1,text:"Sleep mode"},offline:{glyph:H1,text:"Offline"}},p1=class extends c{constructor(){super();this._uid=`c${++f0}`;this._store=new r2;this._timers=new Map;this._deps=[];this._inView=new f1(this);this._startHold=H=>V=>{V.pointerType==="mouse"&&V.button!==0||(this._stopHold(),this._nudgeTarget(H),this._holdDelay=setTimeout(()=>{this._nudgeTarget(H),this._holdRepeat=setInterval(()=>this._nudgeTarget(H),100)},h0))};this._stopHold=()=>{clearTimeout(this._holdDelay),clearInterval(this._holdRepeat)};this._keyStep=H=>V=>{V.detail===0&&this._nudgeTarget(H)};this._lastTarget=null;this._sheet=!1}static getConfigElement(){return document.createElement("catmat-card-editor")}static getStubConfig(H){return{type:"custom:catmat-card",entity:o3(H)[0]??""}}setConfig(H){if(!H||typeof H!="object")throw new Error("Invalid configuration");this._config={...H}}getCardSize(){return 6}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}disconnectedCallback(){super.disconnectedCallback(),this._stopHold();for(let H of this._timers.values())clearTimeout(H);this._timers.clear(),clearTimeout(this._redraw)}shouldUpdate(H){if(!H.has("hass")||H.size>1)return!0;let V=this.hass,M=this._rolesNow(),e=[V.entities,V.config?.unit_system?.temperature,V.themes?.darkMode];M&&e.push(V.states[M.climate],...Object.values(M.entities).map(t=>V.states[t]));let r=e.length===this._deps.length&&e.every((t,i)=>t===this._deps[i]);return this._deps=e,!r}_rolesNow(){let H=this._config?.entity;if(!(!H||!this.hass))return(this._rolesFor!==this.hass.entities||this._roles?.climate!==H)&&(this._roles=a3(this.hass,H),this._rolesFor=this.hass.entities),this._roles}_set(H,V,M=0){this._store.edit(H,V),clearTimeout(this._timers.get(H)),M===0?this._commit(H,V):this._timers.set(H,setTimeout(()=>this._commit(H,V),M)),this.requestUpdate()}_commit(H,V){let M=this._rolesNow();M&&(this._timers.delete(H),this._store.send(H,V),this.requestUpdate(),clearTimeout(this._redraw),this._redraw=setTimeout(()=>this.requestUpdate(),3040),x3(this.hass,M,H,V).catch(()=>{this._store.drop(H),this.requestUpdate(),r1(this,{message:"Couldn't reach the mat",kind:"error",id:"catmat-send"})}))}_press(){let H=this._rolesNow();H&&u3(this.hass,H).catch(()=>r1(this,{message:"Couldn't reach the mat",kind:"error",id:"catmat-send"}))}_nudgeTarget(H){let V=this._lastTarget;if(V===null)return;let M=L2(V+H);if(M===V)return this._stopHold();this._lastTarget=M,this._set("targetC",M,P1)}render(){let H=this._config,V=this._rolesNow();if(!H?.entity||!V)return this._message(H?.entity?"This isn't a CatMat mat. Pick the climate entity of your mat.":"Pick your mat in the card settings.");let M=o1(this.hass),e=v3(p3(this.hass,V),this._store);this._lastTarget=e.targetC;let r=l3(e),t=this._store.waiting,i=this.hass.themes?.darkMode===!0,A=H.name?.trim()||this._deviceName(V)||"Heated bed",d=e.online,n=m3(e,M),l=e.remainingMin!==null?Math.max(1,Math.ceil(e.remainingMin/60)):e.timerH,m=r3({mode:r,energy:this._energy(e,r),tempText:d&&e.power&&e.targetC!==null?String(y(e.targetC,n)):"",timeText:d&&e.power?l!==null?String(l):"--":"",uid:this._uid}),g=g0[r],l1=r==="heat"&&e.heating===!1?"Holding":g.text,B=d&&e.power===!0,Q=d?e.power?e.measuredC!==null?`Now ${d3(e.measuredC,M)}`:"":"Off":"Offline";return o`<ha-card>
      <catmat-lu-root mode="card" data-scheme=${i?"dark":"light"}>
        <div class="card" data-mode=${r} ?data-paused=${!this._inView.visible}>
          <header class="head">
            <div class="titles">
              <h2 class="name">${A}</h2>
              <p class="status" role="status"><svg class=${`glyph${r==="off"||r==="offline"?"":" live"}`} viewBox="0 0 24 24" aria-hidden="true"><path d=${g.glyph}></path></svg>
                <span>${l1}</span>${t?o`<span class="sending" title="Sending to the mat"><span class="visually-hidden">Sending to the mat</span></span>`:a}</p>
            </div>
            <catmat-lu-button kind="quiet" icon-only icon=${B2} label="Mat settings" @click=${()=>this._sheet=!0}></catmat-lu-button>
          </header>

          <div class="art" aria-hidden="true">${m}</div>

          ${d?a:o`<div class="notice" role="status"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${H1}></path></svg>
            <p><strong>Can't reach the mat.</strong> Check it's plugged in and on Wi-Fi.</p></div>`}

          <catmat-dial class="dial" .value=${e.targetC} .measured=${e.measuredC} .unit=${M} .power=${e.power===!0}
              .disabled=${!B} .pending=${t} caption=${Q}
              @catmat-dial-change=${O=>this._set("targetC",O.detail.value,P1)}>
            <div slot="controls" class="dial-controls">
              <catmat-lu-button kind="secondary" icon-only icon=${_2} label="Lower temperature" ?disabled=${!B||(e.targetC??27)<=27}
                @pointerdown=${this._startHold(-1)} @pointerup=${this._stopHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold} @click=${this._keyStep(-1)}></catmat-lu-button>
              <catmat-lu-button class="power" kind=${e.power?"primary":"secondary"} icon-only icon=${i1} label=${e.power?"Turn off":"Turn on"} aria-pressed=${e.power?"true":"false"}
                ?disabled=${!d} @click=${()=>this._set("power",!e.power)}></catmat-lu-button>
              <catmat-lu-button kind="secondary" icon-only icon=${R2} label="Raise temperature" ?disabled=${!B||(e.targetC??55)>=55}
                @pointerdown=${this._startHold(1)} @pointerup=${this._stopHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold} @click=${this._keyStep(1)}></catmat-lu-button>
            </div>
          </catmat-dial>

          ${e.has.fast_heat||e.has.sleep_mode?o`<div class="modes">
            ${e.has.fast_heat?this._tile("Fast heat",t1,e.fast,!d,O=>this._set("fast",O)):a}
            ${e.has.sleep_mode?this._tile("Sleep",a1,e.sleep,!d,O=>this._set("sleep",O)):a}
          </div>`:a}

          ${e.has.timer&&d&&e.timerH!==null?o`<div class="timer">
            <catmat-lu-stepper label="Auto-off" unit="h" min=${1} max=${23} step="1" .value=${e.timerH??1} decrease-label="Shorter" increase-label="Longer" @lu-change=${O=>this._set("timerH",O.detail.value,P1)}></catmat-lu-stepper>
            ${e.remainingMin!==null&&e.power?o`<p class="left"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${E2}></path></svg>${n3(e.remainingMin)} left</p>`:a}
          </div>`:a}
        </div>

        <catmat-lu-sheet .open=${this._sheet} .history=${!1} heading="Mat settings" @lu-close=${()=>this._sheet=!1}>
          ${this._settings(e,M)}
        </catmat-lu-sheet>
      </catmat-lu-root>
    </ha-card>`}_message(H){return o`<ha-card><catmat-lu-root mode="card"><div class="card message"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${V2}></path></svg><p>${H}</p></div></catmat-lu-root></ha-card>`}_deviceName(H){let V=this.hass.states[H.climate]?.attributes.friendly_name;return typeof V=="string"?V:void 0}_energy(H,V){if(V==="off"||V==="offline"||H.targetC===null)return 0;let M=.3+.7*A3(H.targetC);return V==="fast"?1:V==="sleep"?M*.55:M}_tile(H,V,M,e,r){return o`<button class="tile" type="button" aria-pressed=${M?"true":"false"} ?disabled=${e||M===null} @click=${()=>r(!M)}>
      <span class="tile-icon"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${V}></path></svg>
        <svg class="badge" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"></circle><path d=${H2} transform="translate(4 4) scale(.67)"></path></svg></span>
      <span class="tile-label">${H}</span>
    </button>`}_settings(H,V){let M=H.online,e=y(27,V),r=y(54,V);return o`<div class="settings" data-scheme=${this.hass.themes?.darkMode===!0?"dark":"light"}>
      ${M?o`
      ${H.has.schedule?o`<section class="group">
        <div class="group-head"><h3>Schedule</h3>
          <button class="switch" type="button" role="switch" aria-label="Schedule" aria-checked=${H.schedule?"true":"false"} ?disabled=${H.schedule===null}
            @click=${()=>this._set("schedule",!H.schedule)}><span class="knob"><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${H2}></path></svg></span></button></div>
        ${H.has.schedule_start?o`<label class="field"><span>Start</span>
          <input type="time" .value=${H.scheduleStart??""} ?disabled=${H.schedule!==!0}
            @change=${t=>{let i=t.target.value;i&&this._set("scheduleStart",i)}}></label>`:a}
        ${H.has.schedule_duration?o`<catmat-lu-stepper label="Runs for" unit="h" min=${1} max=${23} step="1" .value=${H.scheduleDuration??1}
          ?disabled=${H.schedule!==!0} decrease-label="Shorter" increase-label="Longer"
          @lu-change=${t=>this._set("scheduleDuration",t.detail.value,P1)}></catmat-lu-stepper>`:a}
        ${H.has.schedule_repeat?o`<catmat-lu-segmented label="Repeat" .value=${H.scheduleRepeat??""} ?disabled=${H.schedule!==!0}
          .options=${[{value:"once",label:"Once"},{value:"daily",label:"Every day"}]}
          @lu-change=${t=>this._set("scheduleRepeat",t.detail.value)}></catmat-lu-segmented>`:a}
      </section>`:a}

      ${H.has.sleep_stage_1?o`<section class="group"><h3>Sleep temperatures</h3>
        ${H.stages.map((t,i)=>H.has[`sleep_stage_${i+1}`]?o`<catmat-lu-stepper label=${`Stage ${i+1}`} unit=${V} min=${e} max=${r} step="1"
          .value=${t===null?e:y(t,V)} ?disabled=${t===null} decrease-label="Cooler" increase-label="Warmer"
          @lu-change=${A=>this._stage(i,t,A)}></catmat-lu-stepper>`:a)}
      </section>`:a}

      ${H.has.display_unit?o`<section class="group"><h3>Mat display</h3>
        <catmat-lu-segmented label="Temperature unit" .value=${H.displayUnit??""}
          .options=${[{value:"celsius",label:"\xB0C"},{value:"fahrenheit",label:"\xB0F"}]}
          @lu-change=${t=>this._set("displayUnit",t.detail.value)}></catmat-lu-segmented></section>`:a}

      ${H.has.refresh?o`<catmat-lu-button kind="quiet" icon=${F2} label="Update now" @click=${()=>this._press()}></catmat-lu-button>`:a}`:o`<div class="notice" role="status"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${H1}></path></svg><p>Settings can be changed when the mat is back online.</p></div>`}
    </div>`}_stage(H,V,M){if(V===null)return;let e=o1(this.hass),r=M.detail.value,t=r>y(V,e)?1:-1,i=Math.min(54,Math.max(27,e==="\xB0C"?r:V+t));M.target.value=y(i,e),this._set(`stage${H}`,i,P1)}};p1.properties={hass:{attribute:!1},_config:{state:!0},_sheet:{state:!0}},p1.styles=S3;var B1=class extends c{constructor(){super(...arguments);this._schema=[{name:"entity",required:!0,selector:{entity:{domain:"climate",integration:"catmat"}}},{name:"name",selector:{text:{}}}];this._label=H=>H.name==="entity"?"Mat":"Name";this._changed=H=>{H.stopPropagation(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:H.detail.value},bubbles:!0,composed:!0}))}}setConfig(H){this._config=H}render(){return this._config?o`<ha-form .hass=${this.hass} .data=${this._config} .schema=${this._schema} .computeLabel=${this._label} @value-changed=${this._changed}></ha-form>`:a}};B1.properties={hass:{attribute:!1},_config:{state:!0}};o2("catmat",[w,E,W,D,U]);customElements.get("catmat-dial")||customElements.define("catmat-dial",n1);customElements.get("catmat-card")||(customElements.define("catmat-card",p1),customElements.define("catmat-card-editor",B1));var i2=window;i2.customCards=i2.customCards??[];i2.customCards.some(L=>L.type==="catmat-card")||i2.customCards.push({type:"catmat-card",name:"CatMat heated bed",description:"Temperature, heating modes, timer and schedule for a DiroPet heated cat bed.",preview:!0});
