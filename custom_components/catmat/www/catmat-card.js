var gt="0.2.0";var _s=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;function Wt(r,t){return`${r}-lu-${t}`}function pi(r){if(typeof r!="string"||!_s.test(r))throw new Error(`lucent-ha: prefix "${String(r)}" must be lowercase letters, digits and dashes, starting with a letter (for example "kestrel").`);if(r==="ha"||r.startsWith("ha-"))throw new Error(`lucent-ha: prefix "${r}" would put tags in Home Assistant's own ha-* namespace. Use your app's name.`);if(r==="lu")throw new Error(`lucent-ha: prefix "lu" is confusing next to the bare lu-* tags that iLedClock owns. Use your app's name.`)}function mi(r,t){let e=`-lu-${t}`;return r.endsWith(e)?r.slice(0,-e.length):""}function ws(r){let t=[],e=new Set,i=s=>{if(!e.has(s)){e.add(s);for(let o of s.luDeps)i(o);t.push(s)}};for(let s of r)i(s);return t}function Me(r,t){pi(r);let e={};for(let i of ws(t)){let s=i.luName;if(!s)throw new Error("lucent-ha: an element class has no luName.");let o=Wt(r,s);e[s]=o;let n=customElements.get(o);if(n){let l=n.luVersion;l!==void 0&&l!==gt&&console.warn(`lucent-ha: <${o}> is already defined by lucent-ha ${l}; this bundle has ${gt}. Two versions of one prefix share elements: give each app its own prefix.`);continue}let a=class extends i{};a.luRegisteredPrefix=r,customElements.define(o,a)}return{prefix:r,version:gt,tags:e,tag(i){let s=e[i];if(!s)throw new Error(`lucent-ha: no "${i}" element was registered for prefix "${r}".`);return s}}}var jt=globalThis,Kt=jt.ShadowRoot&&(jt.ShadyCSS===void 0||jt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Le=Symbol(),fi=new WeakMap,Tt=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==Le)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(Kt&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=fi.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&fi.set(e,t))}return t}toString(){return this.cssText}},nt=r=>new Tt(typeof r=="string"?r:r+"",void 0,Le),f=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((i,s,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[o+1],r[0]);return new Tt(e,r,Le)},gi=(r,t)=>{if(Kt)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=jt.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,r.appendChild(i)}},Pe=Kt?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return nt(e)})(r):r;var{is:xs,defineProperty:$s,getOwnPropertyDescriptor:ks,getOwnPropertyNames:Ss,getOwnPropertySymbols:Cs,getPrototypeOf:As}=Object,Yt=globalThis,bi=Yt.trustedTypes,Ts=bi?bi.emptyScript:"",Es=Yt.reactiveElementPolyfillSupport,Et=(r,t)=>r,He={toAttribute(r,t){switch(t){case Boolean:r=r?Ts:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},yi=(r,t)=>!xs(r,t),vi={attribute:!0,type:String,converter:He,reflect:!1,useDefault:!1,hasChanged:yi};Symbol.metadata??=Symbol("metadata"),Yt.litPropertyMetadata??=new WeakMap;var j=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=vi){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&$s(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:o}=ks(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){let a=s?.call(this);o?.call(this,n),this.requestUpdate(t,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??vi}static _$Ei(){if(this.hasOwnProperty(Et("elementProperties")))return;let t=As(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Et("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Et("properties"))){let e=this.properties,i=[...Ss(e),...Cs(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(Pe(s))}else t!==void 0&&e.push(Pe(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return gi(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:He).toAttribute(e,i.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=i.getPropertyOptions(s),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:He;this._$Em=s;let a=n.fromAttribute(e,o.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(t,e,i,s=!1,o){if(t!==void 0){let n=this.constructor;if(s===!1&&(o=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??yi)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:o},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,o]of i){let{wrapped:n}=o,a=this[s];n!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,o,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};j.elementStyles=[],j.shadowRootOptions={mode:"open"},j[Et("elementProperties")]=new Map,j[Et("finalized")]=new Map,Es?.({ReactiveElement:j}),(Yt.reactiveElementVersions??=[]).push("2.1.2");var Oe=globalThis,_i=r=>r,Gt=Oe.trustedTypes,wi=Gt?Gt.createPolicy("lit-html",{createHTML:r=>r}):void 0,Ie="$lit$",K=`lit$${Math.random().toFixed(9).slice(2)}$`,Ne="?"+K,Ms=`<${Ne}>`,ct=document,Lt=()=>ct.createComment(""),Pt=r=>r===null||typeof r!="object"&&typeof r!="function",De=Array.isArray,Ai=r=>De(r)||typeof r?.[Symbol.iterator]=="function",Re=`[ 	
\f\r]`,Mt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,xi=/-->/g,$i=/>/g,at=RegExp(`>|${Re}(?:([^\\s"'>=/]+)(${Re}*=${Re}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ki=/'/g,Si=/"/g,Ti=/^(?:script|style|textarea|title)$/i,Ue=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),p=Ue(1),M=Ue(2),Ei=Ue(3),O=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),Ci=new WeakMap,lt=ct.createTreeWalker(ct,129);function Mi(r,t){if(!De(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return wi!==void 0?wi.createHTML(t):t}var Li=(r,t)=>{let e=r.length-1,i=[],s,o=t===2?"<svg>":t===3?"<math>":"",n=Mt;for(let a=0;a<e;a++){let l=r[a],u,c,d=-1,m=0;for(;m<l.length&&(n.lastIndex=m,c=n.exec(l),c!==null);)m=n.lastIndex,n===Mt?c[1]==="!--"?n=xi:c[1]!==void 0?n=$i:c[2]!==void 0?(Ti.test(c[2])&&(s=RegExp("</"+c[2],"g")),n=at):c[3]!==void 0&&(n=at):n===at?c[0]===">"?(n=s??Mt,d=-1):c[1]===void 0?d=-2:(d=n.lastIndex-c[2].length,u=c[1],n=c[3]===void 0?at:c[3]==='"'?Si:ki):n===Si||n===ki?n=at:n===xi||n===$i?n=Mt:(n=at,s=void 0);let g=n===at&&r[a+1].startsWith("/>")?" ":"";o+=n===Mt?l+Ms:d>=0?(i.push(u),l.slice(0,d)+Ie+l.slice(d)+K+g):l+K+(d===-2?a:g)}return[Mi(r,o+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},Ht=class r{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let o=0,n=0,a=t.length-1,l=this.parts,[u,c]=Li(t,e);if(this.el=r.createElement(u,i),lt.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=lt.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(Ie)){let m=c[n++],g=s.getAttribute(d).split(K),b=/([.?@])?(.*)/.exec(m);l.push({type:1,index:o,name:b[2],strings:g,ctor:b[1]==="."?Zt:b[1]==="?"?Qt:b[1]==="@"?Jt:ht}),s.removeAttribute(d)}else d.startsWith(K)&&(l.push({type:6,index:o}),s.removeAttribute(d));if(Ti.test(s.tagName)){let d=s.textContent.split(K),m=d.length-1;if(m>0){s.textContent=Gt?Gt.emptyScript:"";for(let g=0;g<m;g++)s.append(d[g],Lt()),lt.nextNode(),l.push({type:2,index:++o});s.append(d[m],Lt())}}}else if(s.nodeType===8)if(s.data===Ne)l.push({type:2,index:o});else{let d=-1;for(;(d=s.data.indexOf(K,d+1))!==-1;)l.push({type:7,index:o}),d+=K.length-1}o++}}static createElement(t,e){let i=ct.createElement("template");return i.innerHTML=t,i}};function ut(r,t,e=r,i){if(t===O)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,o=Pt(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(r),s._$AT(r,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=ut(r,s._$AS(r,t.values),s,i)),t}var Xt=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??ct).importNode(e,!0);lt.currentNode=s;let o=lt.nextNode(),n=0,a=0,l=i[0];for(;l!==void 0;){if(n===l.index){let u;l.type===2?u=new bt(o,o.nextSibling,this,t):l.type===1?u=new l.ctor(o,l.name,l.strings,this,t):l.type===6&&(u=new te(o,this,t)),this._$AV.push(u),l=i[++a]}n!==l?.index&&(o=lt.nextNode(),n++)}return lt.currentNode=ct,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},bt=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=ut(this,t,e),Pt(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==O&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ai(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&Pt(this._$AH)?this._$AA.nextSibling.data=t:this.T(ct.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=Ht.createElement(Mi(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let o=new Xt(s,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=Ci.get(t.strings);return e===void 0&&Ci.set(t.strings,e=new Ht(t)),e}k(t){De(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let o of t)s===e.length?e.push(i=new r(this.O(Lt()),this.O(Lt()),this,this.options)):i=e[s],i._$AI(o),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=_i(t).nextSibling;_i(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ht=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,o){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=h}_$AI(t,e=this,i,s){let o=this.strings,n=!1;if(o===void 0)t=ut(this,t,e,0),n=!Pt(t)||t!==this._$AH&&t!==O,n&&(this._$AH=t);else{let a=t,l,u;for(t=o[0],l=0;l<o.length-1;l++)u=ut(this,a[i+l],e,l),u===O&&(u=this._$AH[l]),n||=!Pt(u)||u!==this._$AH[l],u===h?t=h:t!==h&&(t+=(u??"")+o[l+1]),this._$AH[l]=u}n&&!s&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Zt=class extends ht{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},Qt=class extends ht{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},Jt=class extends ht{constructor(t,e,i,s,o){super(t,e,i,s,o),this.type=5}_$AI(t,e=this){if((t=ut(this,t,e,0)??h)===O)return;let i=this._$AH,s=t===h&&i!==h||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==h&&(i===h||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},te=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){ut(this,t)}},Pi={M:Ie,P:K,A:Ne,C:1,L:Li,R:Xt,D:Ai,V:ut,I:bt,H:ht,N:Qt,U:Jt,B:Zt,F:te},Ls=Oe.litHtmlPolyfillSupport;Ls?.(Ht,bt),(Oe.litHtmlVersions??=[]).push("3.3.3");var Hi=(r,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let o=e?.renderBefore??null;i._$litPart$=s=new bt(t.insertBefore(Lt(),o),o,void 0,e??{})}return s._$AI(r),s};var qe=globalThis,_=class extends j{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Hi(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return O}};_._$litElement$=!0,_.finalized=!0,qe.litElementHydrateSupport?.({LitElement:_});var Ps=qe.litElementPolyfillSupport;Ps?.({LitElement:_});(qe.litElementVersions??=[]).push("4.2.2");var Hs=f`
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring) !important; }
  @media (forced-colors: active) {
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: 2px solid CanvasText; }
  }
`,C=f`
  *, *::before, *::after { box-sizing: border-box; }
  button, input, select, textarea { font: inherit; }
  button { color: inherit; }
  a { color: var(--lu-accent); }
  ${Hs}
  button, a, input, select, textarea, summary, [tabindex] { scroll-margin-top: calc(var(--lu-top-chrome, 0px) + var(--lu-focus-scroll-clearance, 12px)); scroll-margin-bottom: calc(var(--lu-bottom-bar, 0px) + var(--lu-focus-scroll-clearance, 12px)); }
  .muted { color: var(--lu-ink-2); }
  .caption { color: var(--lu-ink-3); font-size: var(--lu-type-caption); }
  .icon { display: inline-block; flex: none; width: var(--lu-icon, 24px); height: var(--lu-icon, 24px); --mdc-icon-size: var(--lu-icon, 24px); fill: currentColor; }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`,J=f`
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
`,Pn=f`
  .sheet { background: var(--lu-card); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-card); box-shadow: var(--lu-highlight-rest), var(--lu-shadow-rest); }
  .tile { background: var(--lu-tile); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); }
  .raised { background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised), var(--lu-shadow-raised); }
  .status-dot { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--lu-ink-3); }
  .status-dot.ok { background: var(--lu-positive); }
  .status-dot.warn { background: var(--lu-warning); }
  .status-dot.danger { background: var(--lu-danger); }
`;var Oi=Symbol.for(""),Rs=r=>{if(r?.r===Oi)return r?._$litStatic$},Ii=r=>({_$litStatic$:r,r:Oi});var Ri=new Map,Ve=r=>(t,...e)=>{let i=e.length,s,o,n=[],a=[],l,u=0,c=!1;for(;u<i;){for(l=t[u];u<i&&(o=e[u],(s=Rs(o))!==void 0);)l+=s+t[++u],c=!0;u!==i&&a.push(o),n.push(l),u++}if(u===i&&n.push(t[i]),c){let d=n.join("$$lit$$");(t=Ri.get(d))===void 0&&(n.raw=n,Ri.set(d,t=n)),e=a}return r(t,...e)},tt=Ve(p),On=Ve(M),In=Ve(Ei);function ee(r,t,e,i={}){return r.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,...i,detail:e}))}var y=class extends _{get luPrefix(){let t=this.constructor;return t.luRegisteredPrefix||mi(this.localName,t.luName)}luTag(t){return Ii(Wt(this.luPrefix,t))}emit(t,e,i){return ee(this,t,e,i)}};y.luName="";y.luDeps=[];y.luRegisteredPrefix="";y.luVersion=gt;function Os(r){return/^[Mm][\s\d.,-]/.test(r)}function v(r,t="icon"){return r?Os(r)?p`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${r}></path></svg>`:p`<ha-icon class=${t} .icon=${r} aria-hidden="true"></ha-icon>`:h}var Is=f`
  .pill.secondary:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-glass-raised); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) { color: var(--lu-ink); background-color: var(--lu-reading); border-color: color-mix(in srgb, var(--lu-danger) 55%, var(--lu-edge)); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px color-mix(in srgb, var(--lu-danger) 18%, var(--lu-glass-raised)); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) .icon { color: color-mix(in srgb, var(--lu-danger) 70%, var(--lu-ink)); }
  @media (hover: hover) and (pointer: fine) {
    .pill.secondary:hover:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-material-hover-wash), inset 0 0 0 999px var(--lu-glass-raised); }
  }
`,U=class extends y{constructor(){super(),this.internals=this.attachInternals(),this.kind="secondary",this.icon="",this.iconOnly=!1,this.label="",this.loading=!1,this.disabled=!1,this.fill=!1,this.href="",this.target="",this.type="button"}get blocked(){return this.disabled||this.loading}click(){this.blocked||this.renderRoot.querySelector(".button")?.click()}onClick(t){if(this.blocked){t.preventDefault(),t.stopImmediatePropagation();return}if(this.href)return;let e=this.internals.form;this.type==="submit"?e?.requestSubmit():this.type==="reset"&&e?.reset()}render(){let t=p`
      ${this.loading?p`<span class="spinner" aria-hidden="true"></span>`:v(this.icon)}
      ${this.iconOnly?h:p`<span class=${this.loading&&!this.icon?"label masked":"label"}><slot>${this.label}</slot></span>`}
    `,i=`button ${this.iconOnly?"icon-button":this.kind==="quiet"?"text-button":"pill"} ${this.kind}${this.loading?" loading":""}${this.icon||this.iconOnly?" has-icon":""}`,s=this.iconOnly?this.label||h:h;if(this.href){let o=this.target==="_blank";return p`<a class=${i} href=${this.disabled?h:this.href} target=${this.target||h} rel=${o?"noopener noreferrer":h}
        role=${this.disabled?"link":h} aria-disabled=${this.disabled?"true":h} aria-busy=${this.loading?"true":h} aria-label=${s} @click=${this.onClick}>${t}</a>`}return p`<button class=${i} type="button" ?disabled=${this.disabled} aria-busy=${this.loading?"true":h} aria-label=${s} @click=${this.onClick}>${t}</button>`}};U.luName="button";U.formAssociated=!0;U.shadowRootOptions={..._.shadowRootOptions,delegatesFocus:!0};U.properties={kind:{type:String,reflect:!0},icon:{type:String},iconOnly:{type:Boolean,attribute:"icon-only",reflect:!0},label:{type:String},loading:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},fill:{type:Boolean,reflect:!0},href:{type:String},target:{type:String},type:{type:String}};U.styles=[C,J,Is,f`
      :host { display: inline-flex; min-width: 0; max-width: 100%; vertical-align: middle; }
      :host([hidden]) { display: none; }
      .button { position: relative; text-decoration: none; min-width: var(--lu-target); max-width: 100%; font-family: var(--lu-font); -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
      .label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .label.masked { color: transparent; }
      :host([fill]:not([hidden])) { display: flex; width: 100%; }
      :host([fill]) .button:not(.icon-button) { flex: 1 1 auto; width: 100%; justify-content: center; text-align: center; }
      :host([fill]) .pill, :host([fill]) .text-button { padding-block: var(--lu-space-2); }
      :host([fill]) .label { overflow: visible; white-space: normal; overflow-wrap: anywhere; line-height: 1.25; }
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
    `];var Ni="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",Di="M19,13H5V11H19V13Z",Ui="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";var ie="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var qi="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";function Vi(r,t,e){if(e<=0)return null;switch(r){case"ArrowRight":case"ArrowDown":return(t+1+e)%e;case"ArrowLeft":case"ArrowUp":return(t-1+e)%e;case"Home":return 0;case"End":return e-1;default:return null}}function Bi(r){if(!Number.isFinite(r))return 0;let t=String(Math.abs(r)),e=/e-(\d+)$/.exec(t);return e?Math.min(10,Number(e[1])+(t.split("e")[0].split(".")[1]?.length??0)):Math.min(10,t.split(".")[1]?.length??0)}function Be(r){let{min:t,step:e}=Ot(r);return Math.max(Bi(e),Bi(t))}function Ns(r,t){return Number(r.toFixed(Math.min(10,Math.max(0,t))))}function Ot(r){let t=Number.isFinite(r.min)?r.min:0,e=Number.isFinite(r.max)?Math.max(r.max,t):t,i=Number.isFinite(r.step)&&r.step>0?r.step:1;return{min:t,max:e,step:i}}function Fe(r){return Math.floor((r.max-r.min)/r.step+1e-9)}function Rt(r,t){let e=Math.min(Fe(t),Math.max(0,r));return Ns(t.min+e*t.step,Be(t))}function ze(r,t){let e=Ot(t);return Number.isFinite(r)?Rt(Math.round((r-e.min)/e.step),e):e.min}function We(r,t,e){let i=Ot(e);if(!Number.isFinite(r)||t===0)return ze(r,i);let s=(r-i.min)/i.step,o=Math.round(s);return Math.abs(s-o)<1e-9?Rt(o+t,i):Rt(t>0?Math.ceil(s)+t-1:Math.floor(s)+t+1,i)}function Fi(r,t,e){let i=Ot(e);return t>0?r>=Rt(Fe(i),i):r<=i.min}function zi(r,t,e){return new Intl.NumberFormat(e,{minimumFractionDigits:t,maximumFractionDigits:t}).format(r)}function Wi(r,t){return t===""?r:/^[%°]/.test(t)?`${r}${t}`:`${r} ${t}`}function ji(r){return r<=0?400:100}function Ki(r){switch(r){case"ArrowUp":case"ArrowRight":return 1;case"ArrowDown":case"ArrowLeft":return-1;case"PageUp":return 10;case"PageDown":return-10;case"Home":return"min";case"End":return"max";default:return null}}function Yi(r,t,e){let i=Ot(e);return t==="min"?i.min:t==="max"?Rt(Fe(i),i):We(r,t,i)}var N=class extends y{constructor(){super(),this.holdRepeats=0,this.stopHold=()=>{clearTimeout(this.holdTimer),this.holdTimer=void 0,document.removeEventListener("visibilitychange",this.stopHold)},this.value=0,this.min=0,this.max=100,this.step=1,this.label="",this.unit="",this.error="",this.disabled=!1,this.decreaseLabel="Decrease",this.increaseLabel="Increase"}get range(){return{min:this.min,max:this.max,step:this.step}}disconnectedCallback(){super.disconnectedCallback(),this.stopHold()}willUpdate(t){(t.has("value")||t.has("min")||t.has("max")||t.has("step"))&&(this.value=ze(this.value,this.range))}nudge(t){return this.setValue(We(this.value,t,this.range))}setValue(t){return this.disabled||t===this.value?!1:(this.value=t,this.emit("lu-change",{value:t}),!0)}startHold(t,e){if(this.disabled||e.pointerType==="mouse"&&e.button!==0||(e.currentTarget.setPointerCapture(e.pointerId),document.addEventListener("visibilitychange",this.stopHold),this.holdRepeats=0,!this.nudge(t)))return;let i=()=>{this.holdTimer=setTimeout(()=>{if(!this.nudge(t))return this.stopHold();this.holdRepeats+=1,i()},ji(this.holdRepeats))};i()}onButtonClick(t,e){e.detail===0&&this.nudge(t)}onKeydown(t){let e=Ki(t.key);this.disabled||e===null||t.altKey||t.ctrlKey||t.metaKey||(t.preventDefault(),this.setValue(Yi(this.value,e,this.range)))}stepButton(t){let e=t<0,i=this.disabled||Fi(this.value,t,this.range);return p`<button class="icon-button step" type="button" tabindex="-1" aria-label=${`${e?this.decreaseLabel:this.increaseLabel} ${this.label}`.trim()} ?disabled=${i}
      @pointerdown=${s=>this.startHold(t,s)} @pointerup=${this.stopHold} @pointercancel=${this.stopHold} @lostpointercapture=${this.stopHold} @blur=${this.stopHold}
      @click=${s=>this.onButtonClick(t,s)} @contextmenu=${s=>s.preventDefault()}>${v(e?Di:Ui)}</button>`}render(){let t=zi(this.value,Be(this.range)),e=Wi(t,this.unit);return p`<div class="field">
      <span class="label" id="label">${this.label}</span>
      <div class="control">
        ${this.stepButton(-1)}
        <div class="value" role="spinbutton" tabindex=${this.disabled?h:0} aria-labelledby="label" aria-valuenow=${this.value} aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuetext=${e}
          aria-disabled=${this.disabled?"true":h} aria-invalid=${this.error?"true":h} aria-describedby=${this.error?"error":h} @keydown=${this.onKeydown}>
          <span class="number">${t}</span>${this.unit?p`<span class="unit">${this.unit}</span>`:h}
        </div>
        ${this.stepButton(1)}
      </div>
      ${this.error?p`<p class="error" id="error">${v(ie)}<span>${this.error}</span></p>`:h}
    </div>`}};N.luName="stepper";N.properties={value:{type:Number},min:{type:Number},max:{type:Number},step:{type:Number},label:{type:String},unit:{type:String},error:{type:String},disabled:{type:Boolean,reflect:!0},decreaseLabel:{type:String,attribute:"decrease-label"},increaseLabel:{type:String,attribute:"increase-label"}};N.styles=[C,J,f`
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
    `];var re={now:()=>Date.now(),setTimeout:(r,t)=>globalThis.setTimeout(r,t),clearTimeout:r=>globalThis.clearTimeout(r)};function q(r){typeof window>"u"||window.dispatchEvent(new CustomEvent("haptic",{detail:r}))}var Y=class extends y{constructor(){super(),this.checked=!1,this.disabled=!1,this.busy=!1,this.label=""}click(){this.renderRoot.querySelector("button")?.click()}toggle(t){if(this.disabled||this.busy){t.stopImmediatePropagation();return}this.checked=!this.checked,this.emit("lu-change",{value:this.checked})}render(){return p`<button type="button" role="switch" aria-checked=${this.checked?"true":"false"} aria-label=${this.label||h}
      aria-busy=${this.busy?"true":h} ?disabled=${this.disabled} @click=${this.toggle}><span class="thumb">${v(Ni)}</span></button>`}};Y.luName="switch";Y.shadowRootOptions={..._.shadowRootOptions,delegatesFocus:!0};Y.properties={checked:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0},label:{type:String}};Y.styles=[C,f`
      :host { display: inline-flex; flex: none; vertical-align: middle; }
      :host([hidden]) { display: none; }
      button { position: relative; flex: none; width: 52px; height: 32px; padding: 0; border: 2px solid var(--lu-track-readable); border-radius: var(--lu-radius-pill); background: var(--lu-track-off); cursor: pointer; transition: background-color var(--lu-motion-layer) var(--lu-ease), border-color var(--lu-motion-layer) var(--lu-ease); -webkit-tap-highlight-color: transparent; }
      /* The hit area reaches the target size around the smaller track. */
      button::before { content: ""; position: absolute; inset: min(-2px, calc((28px - var(--lu-target, 48px)) / 2)) min(-6px, calc((48px - var(--lu-target, 48px)) / 2)); }
      .thumb { position: absolute; top: 2px; left: 2px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; color: var(--lu-ink); background: var(--lu-ink-2); transition: translate var(--lu-motion-layer) var(--lu-ease); }
      .thumb .icon { --lu-icon: 16px; opacity: 0; }
      :host([checked]) button { border-color: var(--lu-accent); background: var(--lu-accent); }
      :host([checked]) .thumb { translate: 20px 0; background: var(--lu-canvas); }
      :host([checked]) .thumb .icon { opacity: 1; }
      button:is(:active, [data-pressed]):not(:disabled) .thumb { box-shadow: 0 0 0 6px var(--lu-material-press-wash); }
      button:disabled { cursor: not-allowed; opacity: var(--lu-material-disabled-opacity); }
      :host([busy]) button { cursor: progress; }
      :host([busy]) .thumb { opacity: 0.65; }
      @media (prefers-reduced-motion: no-preference) { :host([busy]) .thumb { animation: lu-breathe 1.2s ease-in-out infinite alternate; } }
      @keyframes lu-breathe { from { opacity: 1; } to { opacity: 0.45; } }
      @media (prefers-reduced-motion: reduce) { button, .thumb { transition: none; } }
      @media (forced-colors: active) {
        button { border-color: ButtonText; }
        .thumb { background: ButtonText; color: ButtonFace; }
        :host([checked]) button { border-color: Highlight; background: Highlight; }
        :host([checked]) .thumb { background: HighlightText; color: Highlight; }
      }
    `];var et=class extends y{constructor(){super(),this.options=[],this.value="",this.label="",this.disabled=!1,this.busy=!1,this.as="radio"}choose(t){this.disabled||this.busy||t===this.value||(this.value=t,this.emit("lu-change",{value:t}))}onKeydown(t){let e=this.options.findIndex(o=>o.value===this.value),i=Vi(t.key,Math.max(0,e),this.options.length);if(i===null||(t.preventDefault(),this.disabled||this.busy))return;this.renderRoot.querySelectorAll("button")[i]?.focus();let s=this.options[i];s&&this.choose(s.value)}render(){let t=this.as==="tab",e=this.options.some(i=>i.value===this.value);return p`<div class="tray" role=${t?"tablist":"radiogroup"} aria-label=${this.label||h} aria-busy=${this.busy?"true":h}>
      ${this.options.map((i,s)=>{let o=i.value===this.value;return p`<button type="button" role=${t?"tab":"radio"} aria-checked=${t?h:String(o)} aria-selected=${t?String(o):h}
          tabindex=${o||!e&&s===0?0:-1} ?disabled=${this.disabled} @click=${()=>this.choose(i.value)} @keydown=${this.onKeydown}>${v(i.icon)}<span>${i.label}</span></button>`})}
    </div>`}};et.luName="choice";et.properties={options:{attribute:!1},value:{type:String},label:{type:String},disabled:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0},as:{type:String}};et.styles=[C,f`
      :host { display: block; min-width: 0; }
      :host([hidden]) { display: none; }
      .tray { display: flex; flex-wrap: wrap; gap: 2px; padding: var(--lu-space-1); border: 1px solid var(--lu-edge); border-radius: calc(var(--lu-target) / 2 + 5px); background: var(--lu-material-well); box-shadow: var(--lu-neumorphic-inset); }
      /* The basis is the words' own width: an option moves to the next row before its text ever breaks. */
      button { display: inline-flex; flex: 1 1 auto; align-items: center; justify-content: center; gap: var(--lu-space-2); min-width: 0; max-width: 100%; min-height: var(--lu-target); padding: 0 6px; border: 1px solid transparent; border-radius: calc(var(--lu-target) / 2); color: var(--lu-ink-2); background: transparent; font: 600 var(--lu-type-label)/1.2 var(--lu-font); text-align: center; overflow-wrap: anywhere; cursor: pointer; transition: background-color var(--lu-motion-label) var(--lu-ease); -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
      .icon { --lu-icon: 20px; }
      button[aria-checked="true"], button[aria-selected="true"] { color: var(--lu-ink); background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised); }
      button:is(:active, [data-pressed]):not(:disabled) { background-image: linear-gradient(var(--lu-material-press-wash), var(--lu-material-press-wash)); transition: none; }
      button:disabled { cursor: not-allowed; }
      :host([disabled]) .tray { opacity: var(--lu-material-disabled-opacity); }
      :host([busy]) button { cursor: progress; }
      :host([busy]) button:is([aria-checked="true"], [aria-selected="true"]) { opacity: 0.7; }
      @media (prefers-reduced-motion: no-preference) { :host([busy]) button:is([aria-checked="true"], [aria-selected="true"]) { animation: lu-breathe 1.2s ease-in-out infinite alternate; } }
      @keyframes lu-breathe { from { opacity: 1; } to { opacity: 0.55; } }
      @media (hover: hover) and (pointer: fine) { button[aria-checked="false"]:hover:not(:disabled), button[aria-selected="false"]:hover:not(:disabled) { background: var(--lu-material-hover-wash); } }
      @media (prefers-reduced-motion: reduce) { button { transition: none; } }
      @media (forced-colors: active) { button[aria-checked="true"], button[aria-selected="true"] { border: 2px solid Highlight; } }
    `];var it=class extends y{constructor(){super(),this.heading="",this.detail="",this.error="",this.waiting="",this.busy=!1,this.stack=!1}render(){return p`<div class="row">
        <div class="main"><span class="heading">${this.heading}</span>${this.detail?p`<span class="detail">${this.detail}</span>`:h}</div>
        <div class="control">${this.busy?p`<span class="spinner" role="img" aria-label="Saving"></span>`:h}<slot></slot></div>
      </div>
      ${this.waiting?p`<div class="note" role="status">${v(qi)}<span>${this.waiting}</span></div>`:h}
      ${this.error?p`<div class="note bad" role="alert">${v(ie)}<span>${this.error}</span></div>`:h}`}};it.luName="setting";it.properties={heading:{type:String},detail:{type:String},error:{type:String},waiting:{type:String},busy:{type:Boolean},stack:{type:Boolean,reflect:!0}};it.styles=[C,f`
      :host { display: block; min-width: 0; container-type: inline-size; color: var(--lu-ink); font-family: var(--lu-font); }
      :host([hidden]) { display: none; }
      .row { display: flex; align-items: center; gap: var(--lu-space-3); min-height: var(--lu-row); padding: var(--lu-space-2) var(--lu-space-4); border-radius: var(--lu-radius-row); background: var(--lu-tile); }
      .main { display: flex; flex: 1 1 8em; flex-direction: column; gap: 2px; min-width: 0; overflow-wrap: anywhere; }
      .heading { font-size: var(--lu-type-body); line-height: 1.3; }
      .detail { color: var(--lu-ink-2); font-size: var(--lu-type-label); line-height: 1.35; }
      .control { display: flex; flex: 0 1 auto; align-items: center; justify-content: flex-end; gap: var(--lu-space-2); min-width: 0; }
      .spinner { flex: none; width: 18px; height: 18px; border: 2px solid var(--lu-track-off); border-top-color: var(--lu-ink); border-radius: 50%; }
      @media (prefers-reduced-motion: no-preference) { .spinner { animation: lu-spin 0.9s linear infinite; } }
      @keyframes lu-spin { to { transform: rotate(360deg); } }
      .note { display: flex; align-items: flex-start; gap: var(--lu-space-2); min-width: 0; padding: var(--lu-space-2) var(--lu-space-4) 0; color: var(--lu-ink-2); font-size: var(--lu-type-label); line-height: 1.4; overflow-wrap: anywhere; }
      .note .icon { --lu-icon: 18px; }
      .note.bad { color: var(--lu-ink); }
      .note.bad .icon { color: var(--lu-danger); }
      :host([stack]) .row { flex-direction: column; align-items: stretch; }
      :host([stack]) .main { flex-basis: auto; }
      :host([stack]) .control ::slotted(*) { flex: 1 1 auto; min-width: 0; }
      @container (max-width: 299px) {
        .row { flex-direction: column; align-items: stretch; }
        .main { flex-basis: auto; }
        .control ::slotted(*) { flex: 1 1 auto; min-width: 0; }
      }
      @media (forced-colors: active) { .row { border: 1px solid CanvasText; } }
    `];var T={compact:680,wide:900,short:500,phone:600,smartMinHeight:440,hysteresis:20};var se={press:90,label:120,focus:150,card:180,layer:220,exit:180,scroll:300,reduce:120,reorder:600,hold:1500},A={handleDismiss:24,anywhereDismiss:72,slop:10,dismissMs:160,resetMs:180,clickGuardMs:400};var dt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},oe=r=>(...t)=>({_$litDirective$:r,values:t}),vt=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var Gi=new Map,It=new WeakMap;function Ds(r){let t=Gi.get(r);return t||(t=new IntersectionObserver(e=>{for(let i of e)for(let s of It.get(i.target)??[])s(i.isIntersecting)},{rootMargin:r}),Gi.set(r,t)),t}function je(r,t,e="0px"){if(typeof IntersectionObserver>"u")return t(!0),()=>{};let i=It.get(r);i||It.set(r,i=new Set),i.add(t);let s=Ds(e);return s.observe(r),()=>{let o=It.get(r);o?.delete(t),(!o||o.size===0)&&(It.delete(r),s.unobserve(r))}}var Us='button, a[href], [role="radio"], [role="option"], [role="tab"], summary, [data-press]';function Xi(r){let t=null,e=0,i=["pointerup","pointercancel","dragstart","contextmenu"],s=a=>{let l=a?window.addEventListener.bind(window):window.removeEventListener.bind(window);for(let u of i)l(u,o,!0);l("scroll",o,{capture:!0,passive:!0})};function o(){window.clearTimeout(e);let a=t;t=null,s(!1),a&&window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>a.removeAttribute("data-pressed")))}let n=a=>{let l=a;if(!(l.pointerType==="mouse"&&l.button!==0)){for(let u of l.composedPath())if(!(!(u instanceof HTMLElement)||!u.matches(Us))){if(u.disabled||u.getAttribute("aria-disabled")==="true")return;o(),t=u,u.setAttribute("data-pressed",""),e=window.setTimeout(o,1500),s(!0);return}}};return r.addEventListener("pointerdown",n,{capture:!0,passive:!0}),()=>{r.removeEventListener("pointerdown",n,!0),o()}}function Nt(r){return typeof r=="object"&&r!==null&&!Array.isArray(r)}function Zi(r){queueMicrotask(()=>{throw r})}function pt(){let r=document.activeElement;for(;r instanceof HTMLElement&&r.shadowRoot?.activeElement;)r=r.shadowRoot.activeElement;return r instanceof HTMLElement?r:null}function Qi(){return typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches}function Ke(){return typeof matchMedia=="function"&&matchMedia("(hover: none) and (pointer: coarse)").matches}function Dt(r){return r instanceof HTMLTextAreaElement?!0:r instanceof HTMLInputElement?["text","search","email","url","tel","password","number",""].includes(r.type):r instanceof HTMLElement&&r.isContentEditable}function Ji(r){let t=e=>r(e);return window.addEventListener("popstate",t),()=>window.removeEventListener("popstate",t)}function tr(r){return window.addEventListener("location-changed",r),()=>window.removeEventListener("location-changed",r)}function er(r){return Nt(r)&&Nt(r.lu)?r.lu:{}}function yt(r){let t=er(r).layer;if(!Nt(t))return 0;let e=t.seq;return typeof e=="number"&&Number.isFinite(e)&&e>0?e:0}function ir(r,t){let e=Nt(r)?r:{},i={...er(e)};for(let[s,o]of Object.entries(t))o===void 0?delete i[s]:i[s]=o;return{...e,lu:i}}var qs=1e3,Ye=1,rr=Symbol.for("lucent-ha:layers"),Ge=class{constructor(t){this.apiVersion=Ye,this._stack=[],this._queue=[],this._waiting=!1,this._timer=null,this._pumping=!1,this._settled=[],this._callbacks=[],this._draining=!1,this._env=t,this._nextSeq=Math.max(1,Math.floor(t.clock.now())),this._stopListening=t.addPopstate(i=>this._onPopstate(i.state)),this._stopLocation=t.addLocationChanged(()=>this._onLocationChanged());let e=yt(t.history.state);e>0&&(this._queue.push({kind:"pop",count:1,top:e}),this._pump())}pushLayer(t,e){let i={id:t,onClose:e,seq:0,open:!0,pushed:!1};return this._stack.push(i),this._queue.push({kind:"push",layer:i}),this._pump(),{id:t,get open(){return i.open},close:(s="api")=>this._close(i,s)}}closeTopLayer(t="api"){let e=this._stack[this._stack.length-1];return e===void 0?!1:(this._close(e,t),!0)}layerDepth(){return this._stack.length}releaseLayers(t){let e=this._stack.splice(0),i=0;for(let s of e)s.open=!1,s.pushed&&i++;return this._notifyClosed(e.reverse(),t),this._pump(),i}whenSettled(){return!this._waiting&&this._queue.length===0?null:new Promise(t=>{this._settled.push(t)})}dispose(){this._stopListening(),this._stopLocation(),this._endWait(),this._stack=[],this._queue=[],this._resolveSettled()}_close(t,e){let i=this._stack.indexOf(t);if(i<0)return;let s=this._stack.splice(i),o=0,n=0;for(let a of s)a.open=!1,a.pushed&&(o++,n=Math.max(n,a.seq));if(o>0){let a=this._queue[this._queue.length-1];a?.kind==="pop"?a.count+=o:this._queue.push({kind:"pop",count:o,top:n})}this._notifyClosed(s.reverse(),e),this._pump()}_onPopstate(t){this._endWait();let e=yt(t),i=this._stack.filter(o=>o.pushed&&o.seq>e);if(i.length>0){this._stack=this._stack.filter(o=>!i.includes(o));for(let o of i)o.open=!1}e>0&&!this._stack.some(o=>o.pushed&&o.seq===e)&&!this._queue.some(o=>o.kind==="pop")&&this._queue.unshift({kind:"pop",count:1,top:e}),this._notifyClosed(i.reverse(),"back"),this._pump()}_onLocationChanged(){let t;for(let e of this._stack)e.pushed&&(t=e);t===void 0||yt(this._env.history.state)===t.seq||this.releaseLayers("navigate")}_pump(){if(!this._pumping){this._pumping=!0;try{for(;!this._waiting&&this._queue.length>0;){let t=this._queue.shift();t?.kind==="push"?this._writeEntry(t.layer):t?.kind==="pop"&&this._startPop(t.count,t.top)}}finally{this._pumping=!1}!this._waiting&&this._queue.length===0&&this._resolveSettled()}}_writeEntry(t){if(!t.open)return;let{history:e}=this._env,i=Math.max(this._nextSeq,yt(e.state)+1);try{e.pushState(ir(e.state,{layer:{id:t.id,seq:i}}),"")}catch(s){this._env.onError(s);return}t.seq=i,t.pushed=!0,this._nextSeq=i+1}_startPop(t,e){yt(this._env.history.state)===e&&(this._waiting=!0,this._timer=this._env.clock.setTimeout(()=>{this._timer=null,this._waiting=!1,this._pump()},qs),this._env.history.go(-t))}_endWait(){this._timer!==null&&this._env.clock.clearTimeout(this._timer),this._timer=null,this._waiting=!1}_resolveSettled(){for(let t of this._settled.splice(0))t()}_notifyClosed(t,e){for(let i of t)this._callbacks.push({layer:i,reason:e});if(!this._draining){this._draining=!0;try{for(let i=this._callbacks.shift();i!==void 0;i=this._callbacks.shift())try{i.layer.onClose(i.reason)}catch(s){this._env.onError(s)}}finally{this._draining=!1}}}};function Vs(r={}){return new Ge({history:r.history??window.history,addPopstate:r.addPopstate??Ji,addLocationChanged:r.addLocationChanged??tr,clock:r.clock??re,onError:r.onError??Zi})}function Bs(){let r=globalThis,t=r[rr];if(t===void 0){let e=Vs();return r[rr]=e,e}if(t.apiVersion!==Ye)throw new Error(`lucent-ha: the page already has a layer manager with apiVersion ${String(t.apiVersion)}, this copy needs ${Ye}`);return t}function sr(r,t){return Bs().pushLayer(r,t)}var{I:Qa}=Pi;var or=r=>r.strings===void 0;var Fs={},ne=(r,t=Fs)=>r._$AH=t;var nr=oe(class extends vt{constructor(){super(...arguments),this.key=h}render(r,t){return this.key=r,t}update(r,[t,e]){return t!==this.key&&(ne(r),this.key=t),e}});var ae="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",ar="M20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.76,4 13.5,4.11 14.2,4.31L15.77,2.74C14.61,2.26 13.34,2 12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12M7.91,10.08L6.5,11.5L11,16L21,6L19.59,4.58L11,13.17L7.91,10.08Z",lr="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var Xe={standard:4e3,action:5e3,error:8e3},cr=0;function Ze(){return cr+=1,`lu-toast-${cr}`}function zs(r,t,e){let i=r==="error"?Xe.error:Xe.standard;if(t!==void 0&&!Number.isNaN(t)&&t>=0){if(t===0||t===1/0)return 0;i=t}return e?Math.max(i,Xe.action):i}var le=class{constructor(t={}){this._current=null,this._waiting=[],this._generation=0,this._timer=null,this._deadline=0,this._remaining=0,this._holds=new Set,this._scheduler=t.scheduler??re,this._onChange=t.onChange}get current(){return this._current?.toast??null}get pending(){return this._waiting.length}show(t){let e=t.id??Ze(),i={id:e,dismiss:()=>this.dismiss(e)};if(!t.message)return i;let s=t.actionLabel??"",o=t.onAction,n=s!==""&&o!==void 0,a={id:e,message:t.message,kind:t.kind??"info",actionLabel:n?s:"",onAction:n?o:void 0,durationMs:zs(t.kind,t.durationMs,n)};if(this._current?.toast.id===e)return this._present(a),i;let l=this._waiting.findIndex(u=>u.id===e);return l>=0?this._waiting[l]=a:this._current?this._waiting.push(a):this._present(a),i}dismiss(t){if(t===void 0||this._current?.toast.id===t){this._current&&this._closeCurrent();return}this._waiting=this._waiting.filter(e=>e.id!==t)}pause(t){if(this._holds.has(t))return;let e=this._holds.size===0;this._holds.add(t),e&&this._timer!==null&&(this._remaining=Math.max(0,this._deadline-this._scheduler.now()),this._clearTimer())}resume(t){!this._holds.delete(t)||this._holds.size>0||this._current&&this._current.toast.durationMs>0&&this._arm(this._remaining)}runAction(){let t=this._current?.entry.onAction;return t?(this._closeCurrent(),t(),!0):!1}takeAll(){let t=this._current?[this._current.entry,...this._waiting]:[...this._waiting];return this.clear(),t.map(e=>({id:e.id,message:e.message,kind:e.kind,actionLabel:e.actionLabel,onAction:e.onAction,durationMs:e.durationMs}))}clear(){this._clearTimer(),this._waiting=[],this._holds.clear(),this._current&&(this._current=null,this._onChange?.(null))}_present(t){this._clearTimer(),this._generation+=1,this._current={toast:{id:t.id,message:t.message,kind:t.kind,actionLabel:t.actionLabel,durationMs:t.durationMs,generation:this._generation},entry:t},this._remaining=t.durationMs,t.durationMs>0&&this._holds.size===0&&this._arm(t.durationMs),this._onChange?.(this._current.toast)}_closeCurrent(){this._clearTimer(),this._current=null;let t=this._waiting.shift();t?this._present(t):this._onChange?.(null)}_arm(t){this._clearTimer();let e=this._generation;this._deadline=this._scheduler.now()+t,this._timer=this._scheduler.setTimeout(()=>{this._current?.toast.generation===e&&(this._timer=null,this._closeCurrent())},t)}_clearTimer(){this._timer!==null&&(this._scheduler.clearTimeout(this._timer),this._timer=null)}};var Ut=new Set,ur=!1;function hr(r){return Ut.add(r),()=>{Ut.delete(r)}}function Ws(r){for(let t of Ut)t.dismiss(r)}function dr(r,t){let e={...t,id:t.id??Ze()};if(ee(r,"lu-toast",e,{cancelable:!0})){let s,o=1/0;for(let n of Ut){let a=js(n,r);a<o&&(s=n,o=a)}s?.show(e)}return Ut.size===0&&!ur&&(ur=!0,console.warn("lucent-ha: showToast() found no toast host. Put your content inside the toolkit's root or app-shell element (they show toasts).")),{id:e.id,dismiss:()=>Ws(e.id)}}function js(r,t){let e=0;for(let i=r;i;i=i.parentNode??i.host??null){if(i===t)return e;e+=1}return 1/0}function pr(){return typeof HTMLElement<"u"&&"popover"in HTMLElement.prototype}var G=class extends y{constructor(){super(),this._queue=new le({onChange:t=>this._onChange(t)}),this._watchingVisibility=!1,this._onVisibility=()=>{document.hidden?this._queue.pause("hidden"):this._queue.resume("hidden")},this._holdPointer=()=>this._queue.pause("pointer"),this._releasePointer=()=>this._queue.resume("pointer"),this._holdFocus=()=>this._queue.pause("focus"),this._releaseFocus=t=>{t.relatedTarget instanceof Node&&this.renderRoot.contains(t.relatedTarget)||this._queue.resume("focus")},this._runAction=()=>{this._queue.runAction()},this._dismiss=()=>this._queue.dismiss(),this.dismissLabel="Dismiss",this._view=null,this._announce=""}connectedCallback(){super.connectedCallback(),this._unregister=hr(this)}disconnectedCallback(){super.disconnectedCallback(),this._unregister?.(),this._unregister=void 0,this._queue.clear(),clearTimeout(this._leaveTimer),this._view=null}show(t){return this._queue.show(t)}dismiss(t){this._queue.dismiss(t)}takeAll(){return this._queue.takeAll()}_onChange(t){if(clearTimeout(this._leaveTimer),this._queue.resume("pointer"),this._queue.resume("focus"),t){this._view={toast:t,leaving:!1},this._announce=t.message,this._watchVisibility(!0);return}this._announce="",this._watchVisibility(!1),this._view&&(this._view={toast:this._view.toast,leaving:!0},this._leaveTimer=setTimeout(()=>{this._view=null},se.exit))}_watchVisibility(t){t!==this._watchingVisibility&&(this._watchingVisibility=t,t?(document.addEventListener("visibilitychange",this._onVisibility),this._onVisibility()):(document.removeEventListener("visibilitychange",this._onVisibility),this._queue.resume("hidden")))}updated(t){if(!t.has("_view"))return;let e=this.renderRoot.querySelector(".toast");e&&pr()&&!e.matches(":popover-open")&&e.showPopover()}_renderToast(t){let{toast:e,leaving:i}=t,s=e.kind==="success"?v(ar,"icon mark"):e.kind==="error"?v(lr,"icon mark"):h;return p`<div class="toast ${e.kind}${i?" leaving":""}" popover=${pr()?"manual":h}
      @pointerenter=${this._holdPointer} @pointerleave=${this._releasePointer} @focusin=${this._holdFocus} @focusout=${this._releaseFocus}>
      ${s}
      <span class="message">${e.message}</span>
      ${e.actionLabel?p`<button class="text-button action" type="button" @click=${this._runAction}>${e.actionLabel}</button>`:h}
      <button class="icon-button dismiss" type="button" aria-label=${this.dismissLabel} @click=${this._dismiss}>${v(ae)}</button>
    </div>`}render(){let t=this._view;return p`<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this._announce}</div>${t?nr(t.toast.generation,this._renderToast(t)):h}`}};G.luName="toast";G.properties={dismissLabel:{type:String,attribute:"dismiss-label"},_view:{state:!0},_announce:{state:!0}};G.styles=[C,J,f`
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
    `];function mr(r,t){return r==="none"&&t==="coarse"?"touch":r==="hover"&&t==="fine"?"fine":"mixed"}function qt(r,t,e,i){return r>=t-(e?i:0)}function Ks(r,t,e){if(t)return"rail";let i=T.hysteresis;return qt(r,T.wide,e==="tabs",i)?"tabs":qt(r,T.compact,e==="tabs"||e==="pills",i)?"pills":"bottom"}function fr(r,t){let e=T.hysteresis,i=r.pointer==="touch",s=r.height<=T.short+(t?.short?e:0),o=r.viewportWidth??r.width,n=qt(o,T.wide,t?.profile==="smart",e),a=r.height>=T.smartMinHeight-(t?.profile==="smart"?e:0),l;return i&&s&&n&&a?l="smart":!qt(r.width,T.phone,t?.profile&&t.profile!=="phone",e)||i&&s?l="phone":i||!qt(r.width,T.wide,t?.profile==="desktop",e)?l="tablet":l="desktop",{profile:l,short:s,touch:i,nav:Ks(r.width,s,t?.nav)}}function Ys(){return Dt(pt())}function Gs(){if(typeof matchMedia!="function")return"mixed";let r=matchMedia("(hover: hover)").matches?"hover":matchMedia("(hover: none)").matches?"none":void 0,t=matchMedia("(pointer: fine)").matches?"fine":matchMedia("(pointer: coarse)").matches?"coarse":"none";return mr(r,t)}var ce=class{constructor(t,e={}){this.width=0,this.height=0,this.state={profile:"tablet",short:!1,touch:!1,nav:"pills"},this._resolved=!1,this._frame=0,this._refresh=()=>{this._apply(this._host.clientWidth)},this._host=t,this._card=e.mode==="card",this._onChange=e.onChange,t.addController(this)}hostConnected(){typeof ResizeObserver<"u"&&(this._observer=new ResizeObserver(()=>this._schedule()),this._observer.observe(this._host)),this._card||(window.addEventListener("resize",this._refresh),window.addEventListener("orientationchange",this._refresh)),this._apply(this._host.clientWidth)}hostDisconnected(){this._observer?.disconnect(),this._observer=void 0,this._frame&&window.cancelAnimationFrame(this._frame),this._frame=0,window.removeEventListener("resize",this._refresh),window.removeEventListener("orientationchange",this._refresh)}measure(){this._apply(this._host.clientWidth)}_schedule(){this._frame||(this._frame=window.requestAnimationFrame(()=>{this._frame=0,this._apply(this._host.clientWidth)}))}_apply(t){let e=Math.round(t);if(e<=0)return;let i=this.height,s=this._card?1e3:Math.round(window.innerHeight);!this._card&&this._resolved&&s<i&&Ys()&&(s=i);let o=Gs(),n=this._card?e:Math.round(window.innerWidth),a=fr({width:e,height:s,viewportWidth:n,pointer:o},this._resolved?this.state:void 0),l=this.state;if(!(!this._resolved||Math.abs(e-this.width)>1||s!==this.height||a.profile!==l.profile||a.short!==l.short||a.touch!==l.touch||a.nav!==l.nav))return;this.width=e,this.height=s,this.state=a,this._resolved=!0;let c=this._host;c.setAttribute("data-lu-profile",a.profile),c.toggleAttribute("data-lu-short",a.short),c.toggleAttribute("data-lu-touch",a.touch),this._card?c.removeAttribute("data-lu-nav"):c.setAttribute("data-lu-nav",a.nav),c.requestUpdate(),this._onChange?.(a)}};var gr=f`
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
`;var X=class extends y{get panelWidth(){return this._profile?.width??0}get profile(){return this._profile?.state}constructor(){super(),this._profile=null,this._profileMode=null,this._stopPresses=null,this._onToast=t=>{let e=this.renderRoot.querySelector("[data-toast]");e&&(e.show(t.detail),t.preventDefault(),t.stopPropagation())},this.mode="card"}connectedCallback(){this._syncProfile(),super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this._stopPresses??=Xi(this)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._stopPresses?.(),this._stopPresses=null}willUpdate(t){t.has("mode")&&this._syncProfile()}_syncProfile(){this._profile&&this._profileMode===this.mode||(this._profile&&(this._profile.hostDisconnected(),this.removeController(this._profile)),this._profile=new ce(this,{mode:this.mode==="panel"?"panel":"card",onChange:t=>{this.emit("lu-profile-change",t)}}),this._profileMode=this.mode)}render(){return tt`<slot></slot><${this.luTag("toast")} data-toast></${this.luTag("toast")}>`}};X.luName="root";X.luDeps=[G];X.properties={mode:{type:String,reflect:!0}};X.styles=[gr,C,f`
    :host { display: block; container-type: inline-size; color: var(--lu-ink); font-family: var(--lu-font); }
  `];var Qe=r=>r??h;function Xs(){return{get top(){return(document.scrollingElement??document.documentElement).scrollTop},scrollTo(r){window.scrollTo({top:r,behavior:"instant"})},target:window,get element(){return document.scrollingElement??document.documentElement}}}function br(r){let t=r;for(;t;){let e=t.luScroller;if(e&&t!==r)return e;t=t.parentNode??t.host??null}return Xs()}var ue=class{constructor(t,e){this.phase="closed",this._layer=null,this._reason="api",this._wanted={history:!1,layer:"sheet"},this._effects=t,this._push=e}open(t){this._wanted=t,this.phase==="closed"&&(this._effects.show(),this.phase="open",t.history&&this._push&&(this._layer=this._push(t.layer,e=>this._layerClosed(e))))}close(t){if(this.phase!=="open")return!1;this.phase="closing",this._reason=t,this._effects.setOpen(!1);let e=this._layer;return this._layer=null,e?.open&&e.close(t),this._effects.exit(t),!0}exited(){this.phase==="closing"&&(this.phase="closed",this._effects.closed(this._reason),this._effects.wantsOpen()&&this.open(this._wanted))}dispose(){let t=this._layer;this._layer=null,this.phase="closed",t?.open&&t.close("api")}_layerClosed(t){this._layer=null,this.close(t==="back"?"back":"api")}};function yr(r){return r.scale>1.01?0:Math.max(0,Math.round(r.innerHeight-r.height-r.offsetTop))}function Je(r,t){return!r&&t?"target":"container"}function _r(r,t){switch(r){case"ArrowDown":return{direction:1,unit:"line"};case"ArrowUp":return{direction:-1,unit:"line"};case"PageDown":return{direction:1,unit:"page"};case"PageUp":return{direction:-1,unit:"page"};case" ":return{direction:t?-1:1,unit:"page"};case"End":return{direction:1,unit:"edge"};case"Home":return{direction:-1,unit:"edge"};default:return null}}function wr(r,t){let e=Math.max(0,t.scrollHeight-t.height),i=r.unit==="line"?40:r.unit==="page"?Math.round(t.height*.875):1/0;return Math.min(e,Math.max(0,t.top+r.direction*i))}var xr=r=>/Chrome\/\d/.test(r),Zs=/^brightness\(\s*(\d*\.?\d+)\s*(%?)\s*\)$/i,vr=r=>!/^(none)?$/i.test(r.trim());function $r(r,t,e){let i=r.trim(),s=Zs.exec(i),o=s?Number(s[1])/(s[2]?100:1):Number.NaN;return{dim:o>=0&&o<=1?Math.round((1-o)*1e4)/1e4:null,flatFrost:e&&vr(i)&&vr(t)}}var Qs={"ha-control-slider":!0,"ha-slider":!0,"ha-control-switch":!0,"ha-control-circular-slider":!0,"ha-hs-color-picker":!0,"ha-map":!0,"lu-slider":!0},Js={"":!0,text:!0,search:!0,email:!0,url:!0,tel:!0,password:!0,number:!0},to={button:!0,a:!0,input:!0,select:!0,textarea:!0,summary:!0};function eo(r){return r.scrollTop>0||r.noDrag||r.editable||r.tag==="textarea"||r.tag==="select"?!0:r.tag==="input"?r.inputType==="range"||Js[r.inputType]===!0:Qs[r.tag]===!0||r.tag.endsWith("-lu-slider")}function ti(r,t){let e=!1,i=!1;for(let s of r){if(s.handle)return"handle";s.grab&&(e=!0),(s.noDrag||s.role==="menuitem"||to[s.tag]===!0)&&(i=!0)}return t?e&&!i?"handle":r.some(eo)?"none":"swipe":"none"}function kr(r){return Math.max(.5,1-r/400)}var he=class{constructor(){this.distance=0,this.via="handle",this._phase="idle",this._id=-1,this._x=0,this._y=0,this._threshold=A.handleDismiss,this._endedAt=-1/0}get active(){return this._phase!=="idle"}get dragging(){return this._phase==="drag"}begin(t,e,i,s){return s==="none"||this._phase==="drag"?"none":(this._id=t,s==="handle"?(this._engage(i,"handle",A.handleDismiss),"engaged"):(this._phase="candidate",this._x=e,this._y=i,"candidate"))}move(t,e,i){if(this._phase==="idle"||t!==this._id)return"none";if(this._phase==="candidate"){let s=e-this._x,o=i-this._y;return Math.abs(s)<A.slop&&Math.abs(o)<A.slop?"pending":o>=A.slop&&o>Math.abs(s)?(this._engage(i,"swipe",A.anywhereDismiss),"engaged"):(this._phase="idle","none")}return this.distance=Math.max(0,i-this._y),"drag"}end(t,e){if(t!==this._id)return"none";let i=this._phase==="drag";return this._phase="idle",i?((this.via==="swipe"||this.distance>=A.slop)&&(this._endedAt=e),this.distance>=this._threshold?"dismiss":"reset"):"none"}cancel(){let t=this._phase==="drag";return this._phase="idle",t}swallowsClick(t){return t-this._endedAt<=A.clickGuardMs}_engage(t,e,i){this._phase="drag",this._y=t,this._threshold=i,this.via=e,this.distance=0}};function Sr(r,t){let e=[];for(let i of r){if(i===t)break;i instanceof Element&&e.push({tag:i.localName,role:i.getAttribute("role")??"",inputType:i instanceof HTMLInputElement?i.type:"",scrollTop:i.scrollTop,handle:i.hasAttribute("data-sheet-handle"),grab:i.hasAttribute("data-sheet-grab"),noDrag:i.hasAttribute("data-no-sheet-drag"),editable:i instanceof HTMLElement&&i.isContentEditable})}return e}var de=class{constructor(t,e){this._model=new he,this._panel=null,this._onTouchStart=i=>{let s=this._panel,o=i.changedTouches[0];if(!s||!o)return;if(i.touches.length>1){this._model.cancel()&&this._springBack();return}if(!this._options.enabled())return;let n=ti(Sr(i.composedPath(),s),!0);this._model.begin(o.identifier,o.clientX,o.clientY,n)==="engaged"&&this._grab(s)},this._onTouchMove=i=>{let s=this._panel,o=i.changedTouches[0];if(!s||!o||!this._model.active)return;let n=this._model.move(o.identifier,o.clientX,o.clientY);n==="engaged"&&this._grab(s),!(n!=="engaged"&&n!=="drag")&&(i.cancelable&&i.preventDefault(),this._follow(s))},this._onTouchEnd=i=>{let s=i.changedTouches[0];s&&this._release(this._model.end(s.identifier,performance.now()))},this._onTouchCancel=()=>{this._model.cancel()&&this._springBack()},this._onPointerDown=i=>{let s=this._panel;if(!s||i.pointerType==="touch"||i.button!==0||!this._options.enabled())return;let o=ti(Sr(i.composedPath(),s),!1);this._model.begin(i.pointerId,i.clientX,i.clientY,o)==="engaged"&&(i.preventDefault(),s.setPointerCapture(i.pointerId),this._grab(s))},this._onPointerMove=i=>{let s=this._panel;!s||i.pointerType==="touch"||this._model.move(i.pointerId,i.clientX,i.clientY)==="drag"&&this._follow(s)},this._onPointerUp=i=>{if(i.pointerType==="touch")return;let s=this._panel;s?.hasPointerCapture(i.pointerId)&&s.releasePointerCapture(i.pointerId),this._release(this._model.end(i.pointerId,performance.now()))},this._onPointerCancel=i=>{i.pointerType!=="touch"&&this._model.cancel()&&this._springBack()},this._onClick=i=>{this._model.swallowsClick(performance.now())&&(i.preventDefault(),i.stopPropagation())},this._host=t,this._options=e,t.addController(this)}hostConnected(){this._sync()}hostUpdated(){this._sync()}hostDisconnected(){this.abort(),this.clear(),this._detach()}abort(){this._model.cancel()}clear(){clearTimeout(this._resetTimer);let t=this._panel?.style;t&&(t.transform="",t.opacity="",t.transition="",t.willChange="")}_sync(){let t=this._options.panel();t!==this._panel&&(this._detach(),t&&this._attach(t))}_attach(t){this._panel=t,t.addEventListener("touchstart",this._onTouchStart,{passive:!0}),t.addEventListener("touchmove",this._onTouchMove,{passive:!1}),t.addEventListener("touchend",this._onTouchEnd),t.addEventListener("touchcancel",this._onTouchCancel),t.addEventListener("pointerdown",this._onPointerDown),t.addEventListener("pointermove",this._onPointerMove),t.addEventListener("pointerup",this._onPointerUp),t.addEventListener("pointercancel",this._onPointerCancel),t.addEventListener("click",this._onClick,!0)}_detach(){let t=this._panel;t&&(t.removeEventListener("touchstart",this._onTouchStart),t.removeEventListener("touchmove",this._onTouchMove),t.removeEventListener("touchend",this._onTouchEnd),t.removeEventListener("touchcancel",this._onTouchCancel),t.removeEventListener("pointerdown",this._onPointerDown),t.removeEventListener("pointermove",this._onPointerMove),t.removeEventListener("pointerup",this._onPointerUp),t.removeEventListener("pointercancel",this._onPointerCancel),t.removeEventListener("click",this._onClick,!0),this._panel=null)}_grab(t){clearTimeout(this._resetTimer),t.style.transition="none",t.style.willChange="transform, opacity"}_follow(t){let e=this._model.distance;t.style.transform=`translate3d(0, ${e}px, 0)`,t.style.opacity=String(kr(e))}_release(t){t==="dismiss"?this._options.onDismiss():t==="reset"&&this._springBack()}_springBack(){let t=this._panel;if(t){if(Qi()){this.clear();return}t.style.transition=`transform ${A.resetMs}ms var(--lu-ease), opacity ${A.resetMs}ms var(--lu-ease)`,t.style.transform="translate3d(0, 0, 0)",t.style.opacity="1",this._resetTimer=setTimeout(()=>this.clear(),A.resetMs)}}};var Tr=`(max-width: ${T.compact-.02}px)`,io=`(min-width: ${T.wide}px), (min-width: ${T.compact}px) and (max-height: ${T.short}px)`,ro=120,so=600,Cr=!1,oo='input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], [role="listbox"], [role="combobox"], [role="menu"], [role="radiogroup"]',no='button, a[href], summary, [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"]';function Ar(r,t){if(r.scrollHeight<=r.clientHeight)return!1;let e=getComputedStyle(r).overflowY;return e!=="auto"&&e!=="scroll"?!1:t<0?r.scrollTop>0:r.scrollTop+r.clientHeight<r.scrollHeight-1}var Z=class extends y{constructor(){super(),this._opener=null,this._scrimDown=!1,this._scrimUp=!1,this._exitToken=0,this._tracking=!1,this._inset=0,this._viewportFrame=0,this._haIntent="scrim",this._haClosedItself=!1,this._liftedAutofocus=[],this._scroller=null,this._lockedTop=0,this._themeWatch=null,this._onToast=t=>{if(this._lifecycle.phase!=="open")return;let e=this._toastHost;e&&(t.preventDefault(),t.stopPropagation(),e.show(t.detail))},this._onCancel=t=>{t.preventDefault(),this._lifecycle.close("escape")},this._onNativeClose=()=>{this._lifecycle.phase==="open"&&!this._dialog?.open&&this._lifecycle.close("api")},this._onScrimDown=t=>{this._scrimDown=t.target===t.currentTarget,this._scrimUp=!1},this._onScrimUp=t=>{this._scrimUp=t.target===t.currentTarget},this._onScrimClick=t=>{this._scrimDown&&this._scrimUp&&t.target===t.currentTarget&&this._lifecycle.close("scrim"),this._scrimDown=!1,this._scrimUp=!1},this._onWheel=t=>{if(t.ctrlKey||Math.abs(t.deltaX)>Math.abs(t.deltaY))return;let e=t.deltaY<0?-1:1;for(let i of t.composedPath()){if(i===t.currentTarget)break;if(i instanceof HTMLElement&&Ar(i,e))return}t.preventDefault()},this._onKeydown=t=>{if(t.defaultPrevented||t.ctrlKey||t.metaKey||t.altKey)return;let e=_r(t.key,t.shiftKey);if(!e)return;let i=t.composedPath(),s=i[0];if(s instanceof Element&&(s.matches(oo)||t.key===" "&&s.matches(no)))return;for(let n of i){if(n===t.currentTarget)break;if(n instanceof HTMLElement&&Ar(n,e.direction))return}t.preventDefault();let o=this.renderRoot.querySelector(".body");o&&o.scrollTo({top:wr(e,{top:o.scrollTop,height:o.clientHeight,scrollHeight:o.scrollHeight})})},this._onPageScroll=()=>{let t=this._scroller;t&&t.top!==this._lockedTop&&t.scrollTo(this._lockedTop)},this._onFooterSlot=t=>{this._hasFooter=t.target.assignedElements({flatten:!0}).length>0},this._onViewport=()=>{this._viewportFrame||(this._viewportFrame=requestAnimationFrame(()=>{this._viewportFrame=0;let t=window.visualViewport,e=this._dialog;if(!t||!e)return;let i=yr({innerHeight:window.innerHeight,height:t.height,offsetTop:t.offsetTop,scale:t.scale});if(i===this._inset)return;let s=i>this._inset;this._inset=i,e.style.setProperty("--lu-keyboard-inset",`${i}px`);let o=pt();s&&Dt(o)&&o?.scrollIntoView({block:"nearest",inline:"nearest"})}))},this._noteHaIntent=t=>{t.type==="keydown"?t.key==="Escape"&&(this._haIntent="escape"):t.composedPath().some(e=>e instanceof Element&&e.getAttribute("data-dialog")==="close")&&(this._haIntent="button")},this._onHaOpened=t=>{if(t.target!==t.currentTarget)return;let e=this._liftedAutofocus.length>0||Ke(),i=this._liftedAutofocus.length>0?this._liftedAutofocus:Array.from(this.querySelectorAll("[autofocus]"));this._restoreAutofocus(),Je(e,i.length>0)==="target"?i[0]?.focus({preventScroll:!0}):Dt(pt())&&pt()?.blur()},this._onHaClosed=t=>{t.target===t.currentTarget&&(this._lifecycle.phase==="open"?(this._haClosedItself=!0,this._lifecycle.close(this._haIntent)):this._lifecycle.phase==="closing"&&(this._exitToken+=1,this._lifecycle.exited()))},this.open=!1,this.heading="",this.subheading="",this.closeLabel="Close",this.layer="sheet",this.history=!0,this.engine="auto",this._engine="native",this._haShown=!1,this._haOpen=!1,this._hasFooter=!1,this._lifecycle=new ue({show:()=>this._present(),exit:t=>this._leave(t),closed:t=>this._finish(t),setOpen:t=>{this.open=t},wantsOpen:()=>this.open},sr),this._swipe=new de(this,{panel:()=>this.renderRoot.querySelector(".panel"),enabled:()=>this._engine==="native"&&this._lifecycle.phase==="open"&&matchMedia(Tr).matches,onDismiss:()=>{this._lifecycle.close("swipe")}})}connectedCallback(){super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this.hasUpdated&&this.open&&this._sync()}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._exitToken+=1,this._lifecycle.dispose(),this._reset()}show(){this.open=!0}close(t="api"){this._lifecycle.close(t)}updated(t){t.has("open")&&this._sync()}_sync(){if(!this.open){this._lifecycle.close("api");return}if(this._lifecycle.phase==="closed"){let t=this._pickEngine();if(t!==this._engine){this._engine=t,this.updateComplete.then(()=>this._sync());return}}this._lifecycle.open({history:this.history,layer:this.layer||"sheet"})}_pickEngine(){if(this.engine==="native")return"native";let t=customElements.get("ha-adaptive-dialog")!==void 0;return this.engine==="ha"&&!t&&!Cr&&(Cr=!0,console.warn(`lucent-ha: <lu-sheet engine="ha"> needs Home Assistant's <ha-adaptive-dialog>, which this page does not have. Using the native dialog.`)),t?"ha":"native"}get _dialog(){return this.renderRoot.querySelector("dialog")}_present(){this._opener=pt();let t=Ke(),e=Array.from(this.querySelectorAll("[autofocus]"));if(t&&this._liftAutofocus(e),this._engine==="ha"){this._haClosedItself=!1,this._haIntent="scrim",this._haShown=!0,this._haOpen=!0,this._lockPage(!0);return}let i=this._dialog;if(!i)throw new Error("lucent-ha: a sheet was opened before it was rendered.");i.removeAttribute("data-leaving"),this._swipe.clear(),this._setLook(i);try{i.showModal()}finally{this._restoreAutofocus()}this.renderRoot.querySelector(".body")?.scrollTo({top:0}),((Je(t,e.length>0)==="target"?e[0]:void 0)??i).focus({preventScroll:!0}),this._trackViewport(!0),this._watchTheme(!0),this._lockPage(!0)}_setLook(t){let e=getComputedStyle(this),i=$r(e.getPropertyValue("--lu-scrim-blur"),e.getPropertyValue("--lu-sheet-blur"),xr(navigator.userAgent));t.toggleAttribute("data-dim",i.dim!==null),i.dim===null?t.style.removeProperty("--_dim"):t.style.setProperty("--_dim",String(i.dim)),t.toggleAttribute("data-flat-frost",i.flatFrost)}_watchTheme(t){if(!t){this._themeWatch?.disconnect(),this._themeWatch=null;return}this._themeWatch||(this._themeWatch=new MutationObserver(()=>{let e=this._dialog;e?.open&&this._setLook(e)}),this._themeWatch.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}_liftAutofocus(t){this._liftedAutofocus=t;for(let e of t)e.removeAttribute("autofocus")}_restoreAutofocus(){for(let t of this._liftedAutofocus)t.setAttribute("autofocus","");this._liftedAutofocus=[]}_leave(t){this._swipe.abort(),this._lockPage(!1);for(let o of this._toastHost?.takeAll()??[])dr(this,o);this._exitToken+=1;let e=this._exitToken,i=()=>{e===this._exitToken&&this._lifecycle.exited()};if(this._engine==="ha"){this._haOpen=!1,this._haClosedItself?queueMicrotask(i):this._exitTimer=setTimeout(i,so);return}this._dialog?.setAttribute("data-leaving",t==="swipe"?"swipe":"");let s=Array.from(this.renderRoot.querySelectorAll(".scrim, .panel"),o=>o.getAnimations()).flat();this._exitTimer=setTimeout(i,se.exit+ro),Promise.allSettled(s.map(o=>o.finished)).then(i)}_finish(t){this._reset();let e=this._opener;this._opener=null,e?.isConnected&&e.focus({preventScroll:!0}),this.emit("lu-close",{reason:t})}_reset(){clearTimeout(this._exitTimer),this._restoreAutofocus(),this._lockPage(!1),this._trackViewport(!1),this._watchTheme(!1),this._haShown=!1,this._haOpen=!1;let t=this._dialog;t&&(t.close(),t.removeAttribute("data-leaving")),this._swipe.clear()}get _toastHost(){return this.renderRoot.querySelector(".toasts")}_lockPage(t){if(t!==(this._scroller!==null)){if(t){let e=br(this);this._scroller=e,this._lockedTop=e.top,e.target.addEventListener("scroll",this._onPageScroll,{passive:!0});return}this._scroller?.target.removeEventListener("scroll",this._onPageScroll),this._scroller=null}}_trackViewport(t){let e=window.visualViewport;if(!(!e||t===this._tracking)){if(this._tracking=t,t){e.addEventListener("resize",this._onViewport),e.addEventListener("scroll",this._onViewport),this._onViewport();return}e.removeEventListener("resize",this._onViewport),e.removeEventListener("scroll",this._onViewport),cancelAnimationFrame(this._viewportFrame),this._viewportFrame=0,this._inset=0,this._dialog?.style.removeProperty("--lu-keyboard-inset")}}_renderToasts(){return tt`<${this.luTag("toast")} class="toasts"></${this.luTag("toast")}>`}_renderHa(){return tt`<ha-adaptive-dialog .open=${this._haOpen} header-title=${this.heading} header-subtitle=${Qe(this.subheading||void 0)}
      @opened=${this._onHaOpened} @closed=${this._onHaClosed} @keydown=${{handleEvent:this._noteHaIntent,capture:!0}} @click=${{handleEvent:this._noteHaIntent,capture:!0}}>
      <slot name="actions" slot="headerActionItems"></slot>
      <slot></slot>
      <slot name="footer" slot="footer"></slot>
      ${this._renderToasts()}
    </ha-adaptive-dialog>`}_renderNative(){return tt`<dialog tabindex="-1" aria-modal="true" aria-labelledby=${Qe(this.heading?"title":void 0)}
      @cancel=${this._onCancel} @close=${this._onNativeClose} @wheel=${this._onWheel} @keydown=${this._onKeydown}>
      <div class="dim" aria-hidden="true"></div>
      <div class="scrim" @pointerdown=${this._onScrimDown} @pointerup=${this._onScrimUp} @click=${this._onScrimClick}>
        <section class="panel${this._hasFooter?" has-footer":""}">
          <div class="grab" data-sheet-grab>
            <div class="handle" data-sheet-handle aria-hidden="true"></div>
            <header class="head">
              <div class="titles">
                ${this.heading?tt`<h2 id="title">${this.heading}</h2>`:h}
                ${this.subheading?tt`<p class="sub">${this.subheading}</p>`:h}
              </div>
              <div class="actions"><slot name="actions"></slot></div>
              <button class="icon-button close" type="button" aria-label=${this.closeLabel} @click=${()=>this._lifecycle.close("button")}>${v(ae)}</button>
            </header>
          </div>
          <div class="body"><slot></slot></div>
          <footer class="footer"><slot name="footer" @slotchange=${this._onFooterSlot}></slot></footer>
        </section>
      </div>
      ${this._renderToasts()}
    </dialog>`}render(){return this._engine==="ha"?this._haShown?this._renderHa():h:this._renderNative()}};Z.luName="sheet";Z.luDeps=[G];Z.properties={open:{type:Boolean,reflect:!0},heading:{type:String},subheading:{type:String},closeLabel:{type:String,attribute:"close-label"},layer:{type:String},history:{converter:{fromAttribute:r=>r!=="false"}},engine:{type:String},_engine:{state:!0},_haShown:{state:!0},_haOpen:{state:!0},_hasFooter:{state:!0}};Z.styles=[C,J,f`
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
      @media ${nt(Tr)} {
        .scrim { align-items: flex-end; padding: 0 0 var(--lu-keyboard-inset, 0px); }
        .panel { --_pad-bottom: var(--lu-safe-bottom, 0px); width: 100%; max-height: min(var(--lu-sheet-max, 90dvh), 100%); padding-inline: var(--lu-safe-left, 0px) var(--lu-safe-right, 0px); border-bottom-width: 0; border-radius: var(--lu-radius-sheet) var(--lu-radius-sheet) 0 0; }
        .handle { display: grid; }
        .head { padding-top: 0; }
      }

      /* Side pane (wide and short screens): full height, against the screen edge, rounded on the inner side. */
      @media ${nt(io)} {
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
      dialog[data-leaving="swipe"] .scrim, dialog[data-leaving="swipe"] .dim { animation-duration: ${nt(`${A.dismissMs}ms`)}; }
      dialog[data-leaving="swipe"] .panel { animation: panel-swipe-out ${nt(`${A.dismissMs}ms`)} var(--lu-ease-exit) both; }
      @media (prefers-reduced-motion: reduce) {
        dialog[data-leaving="swipe"] .panel { animation: panel-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      }
    `];function ao(r){let t=r,e=typeof r=="string"?r:t?.body?.message??t?.message;return typeof e=="string"&&e!==""?e:"That didn't work. Try again."}var _t=class{constructor(t){this.all=new Map,this.echoes=new Map,this.timers=new Map,this.options={explain:ao,echoMs:12e3,refused:"That didn't take. Try again.",...t}}get(t){return this.all.get(t)}busy(t){return this.all.get(t)?.state==="busy"}pending(t){let e=this.all.get(t)?.state;return e==="busy"||e==="sent"}error(t){return this.all.get(t)?.message??""}shown(t,e){let i=this.all.get(t);return i&&i.state!=="failed"?i.value:e}async run(t,e,i,s){let o={state:"busy",value:e,message:""};this.set(t,o);try{let n=await i();return this.all.get(t)!==o||(!s||s()===e?this.clear(t):(this.set(t,{state:"sent",value:e,message:""}),this.echoes.set(t,s),this.timers.set(t,setTimeout(()=>this.fail(t,e,this.options.refused),this.options.echoMs)))),n}catch(n){this.all.get(t)===o&&this.fail(t,e,this.options.explain(n));return}}settle(){for(let[t,e]of[...this.echoes])e()===this.all.get(t)?.value&&this.clear(t)}fail(t,e,i){this.set(t,{state:"failed",value:e,message:i})}clear(t){this.stop(t),this.all.delete(t)&&this.options.changed()}dispose(){for(let t of[...this.timers.keys()])this.stop(t);this.all.clear()}set(t,e){this.stop(t),this.all.set(t,e),this.options.changed()}stop(t){clearTimeout(this.timers.get(t)),this.timers.delete(t),this.echoes.delete(t)}};var I=oe(class extends vt{constructor(r){if(super(r),r.type!==dt.PROPERTY&&r.type!==dt.ATTRIBUTE&&r.type!==dt.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!or(r))throw Error("`live` bindings can only contain a single expression")}render(r){return r}update(r,[t]){if(t===O||t===h)return t;let e=r.element,i=r.name;if(r.type===dt.PROPERTY){if(t===e[i])return O}else if(r.type===dt.BOOLEAN_ATTRIBUTE){if(!!t===e.hasAttribute(i))return O}else if(r.type===dt.ATTRIBUTE&&e.getAttribute(i)===t+"")return O;return ne(r),t}});function Lr(r,t){let e=r.config?.unit_system?.temperature;return e==="°F"||e==="°C"?e:Number(t?.attributes.min_temp)>=60?"°F":"°C"}var wt=(r,t)=>t==="°F"?(r-32)*5/9:r,H=(r,t)=>Math.round(t==="°F"?r*9/5+32:r),L=(r,t)=>`${H(r,t)}${t}`;function lo(r){let t=r.locale?.time_format;return t==="12"?!0:t==="24"?!1:void 0}var Er=new Map;function Mr(r,t,e){let i=`${r} ${t} ${e}`,s=Er.get(i);return s||(s=new Intl.DateTimeFormat(r,{hour:"numeric",...e?{minute:"2-digit"}:{},...t===void 0?{}:{hour12:t}}),Er.set(i,s)),s}function P(r,t){let e=r.locale?.language??r.language??"en",i=lo(r),o=!(Mr(e,i,!1).resolvedOptions().hour12===!0)||new Date(t).getMinutes()!==0;return Mr(e,i,o).format(t).replace(/[\u00a0\u202f]/g," ")}function Pr(r){let t=Math.round(r/6e4);if(t<60)return`${t} min`;let e=Math.floor(t/60),i=t%60;return e>=3||i<5?`${Math.round(t/60)} h`:`${e} h ${i} min`}var w=27,x=55,Vt=54,xt=1,$t=23,co=8,uo=["online","enabling","no_controls","reconnecting","no_wifi","no_power","offline"];function $(r,t,e){let i=t[e],s=i?r.states[i]:void 0;return s&&s.state!=="unavailable"&&s.state!=="unknown"?s:void 0}var mt=r=>{if(r===null||r===""||r===void 0)return null;let t=Number(r);return Number.isFinite(t)?t:null},Hr=r=>r?r.state==="on":null;function ho(r,t,e){let i=$(r,t,"connection")?.state;return i&&uo.includes(i)&&(e||i==="no_power"||i==="no_wifi"||i==="offline"||i==="reconnecting")?i:!e||$(r,t,"connected")?.state==="off"?"offline":$(r,t,"controls")?.state==="off"?"no_controls":"online"}function Rr(r,t){let e=$(r,t,"climate"),i=Lr(r,e),s=ho(r,t,e),o=s!=="no_wifi"&&s!=="no_power"&&s!=="offline",n=e?.attributes??{},a=e?.state==="heat",l=mt(n.temperature),u=S=>{let At=mt(S?.state);return At===null?null:wt(At,String(S?.attributes.unit_of_measurement??i))},c=null,d=NaN;if(t.temperature){let S=$(r,t,"temperature");c=u(S),typeof S?.attributes.measured_at=="string"&&(d=Date.parse(S.attributes.measured_at))}else{let S=mt(n.current_temperature);c=S===null?null:wt(S,i)}let m=$(r,t,"remaining"),g=mt(m?.state),b=m?.attributes.unit_of_measurement==="h"?60:m?.attributes.unit_of_measurement==="s"?1/60:1,ot=a&&m&&g!==null?Date.parse(m.last_changed)+(g*b+1)*6e4:null,z=$(r,t,"start")?.state,Q=$(r,t,"repeat")?.state,D=$(r,t,"powerCut"),R=D?Date.parse(D.state):NaN,W=typeof D?.attributes.power_back=="string"?Date.parse(D.attributes.power_back):NaN,E=D?.attributes.settings_restored,zt=$(r,t,"unit")?.state;return{unit:i,link:s,reachable:o,usable:o&&s!=="no_controls"&&e!==void 0,power:a,heating:a&&n.hvac_action==="heating",targetC:l===null?null:Math.round(wt(l,i)),measuredC:c,measuredAt:Number.isFinite(d)?d:null,quickLook:$(r,t,"quickLook")?.state??null,returnsToC:mt($(r,t,"fast")?.attributes.returns_to),fast:Hr($(r,t,"fast")),sleep:Hr($(r,t,"sleep")),hours:mt($(r,t,"timer")?.state),endsAt:ot,schedule:{on:$(r,t,"schedule")?.state==="on",start:z?z.slice(0,5):null,hours:mt($(r,t,"duration")?.state),repeat:Q==="once"||Q==="daily"?Q:null},stages:["stage1","stage2","stage3","stage4"].map(S=>{let At=u($(r,t,S));return At===null?null:Math.round(At)}),displayUnit:zt==="celsius"?"°C":zt==="fahrenheit"?"°F":null,powerCut:Number.isFinite(R)?{at:R,back:Number.isFinite(W)?W:null,restored:typeof E=="boolean"?E:null}:null}}var Or=(r,t)=>r!==null&&t!==null&&Math.abs(t-r)<=6e4?r:t;function pe(r,t,e){let[i=0,s=0]=t.split(":").map(Number),o=new Date(r);return o.setDate(o.getDate()+e),o.setHours(i,s,0,0),o.getTime()}function ei(r,t){if(!r.on||!r.start)return null;let e=pe(t,r.start,0);return e>t?e:pe(t,r.start,1)}function po(r,t){if(!r.on||!r.start||r.hours===null)return null;let e=pe(t,r.start,0),i=e<=t?e:pe(t,r.start,-1);return t<i+r.hours*36e5?i:null}function Ir(r,t){let e=po(r.schedule,t),i=r.powerCut;return e===null||r.power||!i?null:i.at<=e&&(i.back===null||i.back>=e)?e:null}function Nr(r,t){let e=new Date(r),i=new Date(t);return e.toDateString()===i.toDateString()?e.getHours()>=18?"tonight":"today":e.getHours()<5&&i.getHours()>=5?"tonight":"tomorrow"}var me=r=>r.heating&&(r.measuredC===null||r.targetC===null||r.targetC-r.measuredC>1.5);function Dr(r,t){let e=(t-r)/co;return e<1?0:Math.ceil(e)}function Ur(r,t,e,i){return t.link==="no_wifi"?{headline:"Off Wi-Fi",line:"The bed has power but lost the Wi-Fi"}:t.link==="no_power"?{headline:"No power",line:"Check its plug. The schedule comes back by itself"}:t.link==="offline"?{headline:"Not connected",line:"Check its plug and the Wi-Fi"}:t.link==="reconnecting"?{headline:"Reconnecting",line:"Back in a moment"}:t.power?mo(t,i):go(r,t,e)}function mo(r,t){let{unit:e,measuredC:i,targetC:s}=r;if(r.fast)return{headline:"Fast heat",line:t===null?`On its way to ${L(x,e)}`:`Then back to ${L(t,e)}`};if(r.sleep)return{headline:"Sleep",line:"Cooler in steps"};if(me(r)){if(i===null||s===null)return{headline:"Warming up",line:"Just switched on"};let o=Dr(i,s);return{headline:"Warming up",line:o===0?"Almost there":`Ready in about ${o} min`}}return i!==null&&s!==null&&i-s>1.5?{headline:`Cooling to ${L(s,e)}`,line:"Slowly cooling down"}:{headline:"Warm",line:s===null?"":`Holding ${L(s,e)}`}}var fo=15*6e4,qr=(r,t)=>r.measuredAt!==null&&t-r.measuredAt>fo;function Vr(r,t,e){return t.measuredC===null?"Not measured yet":qr(t,e)?`At ${P(r,t.measuredAt)}`:"Now"}function go(r,t,e){let i=Ir(t,e);if(i!==null)return{headline:"Off",line:`Missed the ${P(r,i)} start, the power was out`};let s=ei(t.schedule,e);return s!==null?{headline:"Off",line:`Warms up ${Nr(s,e)} at ${P(r,s)}`}:{headline:"Off",line:t.hours===null?"":`Runs for ${t.hours} h when you start it`}}var bo={online:"Connected",enabling:"Connected, getting the buttons ready",no_controls:"Connected, but it does not take commands",reconnecting:"Reconnecting",no_wifi:"The bed lost the Wi-Fi",no_power:"The bed has no power",offline:"Not connected"},Br=r=>bo[r];function Fr(r,t,e){let i=new Date(t),s=new Date(e);return s.setDate(s.getDate()-1),i.toDateString()===new Date(e).toDateString()?"Today":i.toDateString()===s.toDateString()?"Yesterday":i.toLocaleDateString(r.locale?.language??"en",{month:"short",day:"numeric"})}function zr(r,t,e){if(!t)return"None seen";let i=t.restored===null?"":t.restored?", schedule put back":", schedule not put back yet";return`${Fr(r,t.at,e)} at ${P(r,t.at)}${i}`}var Wr=(r,t)=>`${r.value}${r.unit||t}`;function vo(r,t){let e=r.temperature&&Wr(r.temperature,t),i=r.hours&&`${r.hours.value} h`;return e?i?`Warm to ${e} for ${i}`:`Warm to ${e}`:i?`Warm it for ${i}`:"Warm it up"}function jr(r,t,e){let i=t.below&&Wr(t.below,e.unit),s=i?`If it gets below ${i}`:"If it gets too cold";if(t.lost.length){let o=t.lost.find(n=>n.part==="automation");return{label:"If it gets too cold",value:o?`Its automation is ${o.unavailable?"unavailable":"missing"}`:"One of its settings is missing"}}return e.running?{label:i?`It got below ${i}`:"It got too cold",value:e.endsAt===null?"Warming it now":`Warm until ${P(r,e.endsAt)}`}:e.on?e.never?{label:"Needs “Measure while off”",value:"Tap to set it up"}:{label:s,value:vo(t,e.unit)}:{label:s,value:"Do nothing"}}function Kr(r,t,e,i){let s=t.measuredC===null?"":`${L(t.measuredC,t.unit)} ${qr(t,i)?`at ${P(r,t.measuredAt)}`:"now"}. `;if(e===null)return`${s}Not needed so far`;let o=Fr(r,e,i);return`${s}Last warmed ${o==="Today"||o==="Yesterday"?o.toLowerCase():`on ${o}`} at ${P(r,e)}`}function Yr(r,t){let e=ei(r,t);return e!==null&&e-t<=36e5}function fe(r,t,e=0){let[i=0,s=0]=t.split(":").map(Number),o=new Date(2e3,0,1,i+e,s);return P(r,o.getTime())}function Gr(r,t){if(!t.on||!t.start)return"No schedule";let e=t.repeat==="once"?"Once":"Every day",i=fe(r,t.start);return t.hours===null?`${e} at ${i}`:`${e}, ${i} to ${fe(r,t.start,t.hours)}`}function Xr(r,t){if(!t.on)return"Off. The bed warms only when you start it";if(!t.start||t.hours===null)return"Pick a start time and how long it runs";let e=t.repeat==="once"?"once":"every day";return`Warms from ${fe(r,t.start)} to ${fe(r,t.start,t.hours)}, ${e}`}var ge=["below","temperature","hours"];function Zr(r){return r?.automation?[r.automation,...ge.map(t=>r[t]).filter(t=>!!t)]:[]}function Qr(r,t){if(!t?.automation)return null;let e={on:null,lastAt:null,id:null,below:null,temperature:null,hours:null,lost:[]},i=(o,n,a)=>{e.lost.push({entity:o,part:n,unavailable:a!==void 0})},s=r.states[t.automation];if(s?.state==="on"||s?.state==="off"){e.on=s.state==="on";let{last_triggered:o,id:n}=s.attributes,a=typeof o=="string"?Date.parse(o):Number.NaN;e.lastAt=Number.isNaN(a)?null:a,e.id=typeof n=="string"||typeof n=="number"?String(n):null}else i(t.automation,"automation",s);for(let o of ge){let n=t[o];if(!n)continue;let a=r.states[n],l=a&&a.state!==""?Number(a.state):Number.NaN;if(!a||!Number.isFinite(l)){i(n,o,a);continue}let{min:u,max:c,step:d,unit_of_measurement:m}=a.attributes;e[o]={value:l,unit:typeof m=="string"?m:"",min:Number(u??0),max:Number(c??100),step:Number(d)>0?Number(d):1}}return e}var yo=9e4;function Jr(r,t){return r.lastAt!==null&&t?.state==="heat"&&Math.abs(r.lastAt-Date.parse(t.last_changed))<=yo}var k=864e5,ts=[["climate","climate"],["temperature","temperature"],["connection","connection"]];async function es(r,t,e){let i=ts.map(([,n])=>t[n]).filter(n=>!!n),s=await r.callWS({type:"history/history_during_period",start_time:new Date(e-k).toISOString(),end_time:new Date(e).toISOString(),entity_ids:i,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),o=n=>(n?s[n]??[]:[]).map(a=>({at:(a.lc??a.lu??0)*1e3,value:a.s}));return{climate:o(t.climate),temperature:o(t.temperature),connection:o(t.connection)}}function ii(r,t,e,i){let s=!1;for(let[o,n]of ts){let a=e[n],l=a?t.states[a]:void 0;if(!l)continue;let u=r[o],c=u[u.length-1];if(c?.value===l.state)continue;let d=Date.parse(l.last_changed);for(u.push({at:Number.isFinite(d)?Math.max(d,c?.at??0):i,value:l.state});u.length>1&&u[1].at<=i-k;)u.shift();s=!0}return s}function _o(r,t){return t==="no_power"||t==="no_wifi"||t==="offline"?t:r==="heat"?"warm":r==="off"?"off":r===null?null:"offline"}function is(r,t,e,i){let s=[...r.climate.map(u=>({...u,key:0})),...r.temperature.map(u=>({...u,key:1})),...r.connection.map(u=>({...u,key:2}))].sort((u,c)=>u.at-c.at),o=[null,null,null],n=[],a=t,l=u=>{let c=Math.min(u,e);if(c<=a)return;let d=_o(o[0]??null,o[2]??null);if(d){let m=(d==="warm"||d==="off")&&o[1]!==null?Number(o[1]):NaN,g=Number.isFinite(m)?wt(m,i):null,b=n[n.length-1];b&&b.to===a&&b.kind===d&&b.tempC===g?b.to=c:n.push({from:a,to:c,kind:d,tempC:g})}a=c};for(let u of s)u.at>a&&l(u.at),o[u.key]=u.value;return l(e),n}function rs(r){return r.reduce((t,e)=>e.kind==="warm"?t+e.to-e.from:t,0)}var ve=20*6e4,wo=2*6e4,be=10*6e4;function xo(r){let t=[],e=NaN,i=0,s=0,o=0,n=()=>{i>0&&t.push({at:s/i,c:o/i}),i=s=o=0};for(let u of r)for(let c=u.from;c<u.to;){let d=Math.floor(c/be),m=Math.min(u.to,(d+1)*be);d!==e&&n(),e=d,i+=m-c,s+=(c+m)/2*(m-c),o+=u.c*(m-c),c=m}n();let a=r[0],l=r[r.length-1];for(;t.length&&t[0].at-a.from<be/2;)t.shift();for(;t.length&&l.to-t[t.length-1].at<be/2;)t.pop();return t.unshift({at:a.from,c:a.c}),t.push({at:l.to,c:l.c}),t}function ss(r,t,e,i){let s={runs:[],breaks:[],quiet:[],warm:[]},o=[],n=()=>{o.length&&s.runs.push(xo(o)),o=[]},a=null,l=(m,g,b)=>{a??={from:m,to:g,kinds:new Map},a.to=g,a.kinds.set(b,(a.kinds.get(b)??0)+g-m)},u=()=>{if(a&&a.to-a.from>=ve){n();let m=[...a.kinds].sort((g,b)=>+(b[0]!==null)-+(g[0]!==null)||b[1]-g[1])[0][0];s.breaks.push({from:a.from,to:a.to,kind:m})}a=null},c=t,d=null;for(let m of r){if(m.from>c&&l(c,m.from,null),c=m.to,m.kind!=="warm"&&m.kind!=="off"){l(m.from,m.to,m.kind);continue}if(u(),m.kind==="warm"){let b=s.warm[s.warm.length-1];b&&d==="warm"&&m.from-b.to<ve?b.to=m.to:s.warm.push({from:m.from,to:m.to})}d=m.kind;let g=m.tempC??(m.kind==="warm"&&m.to-m.from>=wo?i:null);g!==null?o.push({from:m.from,to:m.to,c:g}):m.kind==="off"&&m.to-m.from>=ve&&(n(),s.quiet.push({from:m.from,to:m.to}))}return c<e&&l(c,e,null),u(),n(),s}function ye(r,t,e){let i=t.breaks.find(o=>e>=o.from&&e<=o.to);if(i)return{kind:i.kind,tempC:null};let s=null;for(let o of r){if(o.from>e)break;(o.kind==="warm"||o.kind==="off")&&(s=o)}return!s||e-s.to>=ve?{kind:null,tempC:null}:{kind:s.kind,tempC:s.tempC}}var $o={climate:"mat",fast:"fast_heat",sleep:"sleep_mode",timer:"timer",remaining:"timer_remaining",temperature:"temperature",schedule:"schedule",start:"schedule_start",duration:"schedule_duration",repeat:"schedule_repeat",stage1:"sleep_stage_1",stage2:"sleep_stage_2",stage3:"sleep_stage_3",stage4:"sleep_stage_4",unit:"display_unit",connection:"connection",powerCut:"last_power_cut",connected:"connected",controls:"controls_ready",refresh:"refresh",quickLook:"quick_look"},ko=new Map(Object.entries($o).map(([r,t])=>[t,r]));function os(r,t){let e={climate:t},i=r.entities[t]?.device_id;if(!i)return e;for(let s of Object.values(r.entities)){if(!s||s.device_id!==i||s.platform!==void 0&&s.platform!=="catmat")continue;let o=s.translation_key?ko.get(s.translation_key):void 0;o&&o!=="climate"&&(e[o]=s.entity_id)}return e}var So=500,Co=15e3,Ao=6e4,To=10*6e4,Eo=["climate","temperature","connection"],_e=class{constructor(){this.roles={};this.mat=null;this.backC=null;this.endsAt=null;this.series=null;this.seriesAt=0;this.slowStart=!1;this.ops=new _t({changed:()=>this.changed(),refused:"The bed did not take that. Try again."});this.cold=null;this.byCold=!1;this.coldOps=new _t({changed:()=>this.changed(),refused:"Home Assistant did not take that. Try again."});this.entity="";this.registry=null;this.watch=[];this.seen=[];this.listeners=new Set;this.waiting=new Map;this.visible=!1;this.loading=!1;this.loadedAt=0}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}changed(){for(let t of this.listeners)t()}update(t,e,i){let s=this.hass?.locale!==t.locale||this.hass?.themes!==t.themes;this.hass=t;let o=s;(e!==this.entity||t.entities!==this.registry||i!==this.coldConfig)&&(e!==this.entity&&this.reset(),this.entity=e,this.registry=t.entities,this.coldConfig=i,this.roles=os(t,e),this.watch=[...Object.values(this.roles),...Zr(i)],o=!0),this.watch.length!==this.seen.length&&(o=!0);for(let n=0;n<this.watch.length;n++){let a=t.states[this.watch[n]];a!==this.seen[n]&&(o=!0),this.seen[n]=a}this.seen.length=this.watch.length,o&&(this.read(),this.changed())}read(){let t=this.mat,e=this.mat=Rr(this.hass,this.roles);this.endsAt=e.endsAt=Or(this.endsAt,e.endsAt),e.returnsToC!==null?this.backC=e.returnsToC:e.targetC!==null&&e.targetC<x&&e.fast===!1&&(this.backC=e.targetC),!e.reachable&&t?.reachable&&this.forget(),this.ops.settle();let i=this.cold=Qr(this.hass,this.coldConfig);this.byCold=i!==null&&e.reachable&&Jr(i,this.hass.states[this.roles.climate??""]),this.coldOps.settle(),e.link!=="enabling"?(clearTimeout(this.enabling),this.enabling=void 0,this.slowStart=!1):!this.enabling&&!this.slowStart&&(this.enabling=setTimeout(()=>{this.enabling=void 0,this.slowStart=!0,this.changed()},Co)),this.series&&ii(this.series,this.hass,this.roles,Date.now())&&this.seriesAt++}forget(){for(let[t,e]of this.waiting)e.ops===this.ops&&(clearTimeout(e.timer),e.skip(),this.ops.clear(t),this.waiting.delete(t))}reset(){this.forget(),this.ops.dispose(),this.seen=[],this.mat=null,this.backC=null,this.endsAt=null,this.series=null,this.loadedAt=0}setVisible(t){t!==this.visible&&(this.visible=t,clearInterval(this.clock),t&&(this.clock=setInterval(()=>{this.changed(),this.load()},Ao),this.load(),this.changed()))}load(){let t=Date.now();if(this.loading||!this.hass||!this.mat||this.series&&t-this.loadedAt<To){this.series&&(this.loadedAt=t);return}this.loading=!0;let e=this.entity;es(this.hass,this.roles,t).then(i=>{e===this.entity&&(ii(i,this.hass,this.roles,Date.now()),this.series=i,this.seriesAt++,this.loadedAt=Date.now(),this.changed())}).catch(i=>console.warn("catmat-card: history",i)).finally(()=>{this.loading=!1})}day(){let t=Date.now(),e=this.roles.temperature,i=e&&this.hass.states[e]?.attributes.unit_of_measurement||this.mat?.unit||"°C";return{from:t-k,to:t,unit:String(i)}}get dayRoles(){return Eo.some(t=>this.roles[t])}dispose(){for(let t of this.waiting.values())clearTimeout(t.timer),t.send();this.waiting.clear(),clearInterval(this.clock),clearTimeout(this.enabling),this.visible=!1,this.ops.dispose(),this.coldOps.dispose()}call(t,e,i,s={}){let o=this.roles[i];return o?this.hass.callService(t,e,{entity_id:o,...s}):Promise.reject(new Error("The integration does not offer this yet"))}run(t,e,i,s){q("light"),this.ops.run(t,e,i,s)}later(t,e,i,s,o=this.ops){let n=this.waiting.get(t);clearTimeout(n?.timer);let a=()=>{},l=()=>{},u=new Promise((c,d)=>{l=()=>c(void 0),a=()=>{this.waiting.delete(t),s()===e?c(void 0):i().then(c,d),this.changed()}});this.waiting.set(t,{ops:o,timer:setTimeout(a,So),skip:l,send:a}),o.run(t,e,()=>u,s),n?.skip()}get stepping(){return this.waiting.has("target")}shown(t,e){return this.ops.shown(t,e)}power(t){this.run("power",t,()=>this.call("climate","set_hvac_mode","climate",{hvac_mode:t?"heat":"off"}),()=>this.mat?.power)}targetCall(t){return[()=>this.call("climate","set_temperature","climate",{temperature:H(t,this.mat.unit)}),()=>this.mat?.targetC]}target(t){t===x&&!this.mat?.fast&&(this.backC=null);let e=this.waiting.get("target");e&&(clearTimeout(e.timer),this.waiting.delete("target"));let[i,s]=this.targetCall(t);this.ops.run("target",t,i,s),e?.skip()}stepTarget(t){let e=this.shown("target",this.mat?.targetC??null);if(e===null)return;let i=Math.min(x,Math.max(w,e+t));i!==e&&(i===x&&!this.mat?.fast&&(this.backC=null),this.later("target",i,...this.targetCall(i)))}fast(t){this.run("fast",t,()=>this.call("switch",t?"turn_on":"turn_off","fast"),()=>this.mat?.fast)}sleep(t){this.run("sleep",t,()=>this.call("switch",t?"turn_on":"turn_off","sleep"),()=>this.mat?.sleep)}hours(t){let e=Math.min($t,Math.max(xt,t));this.later("hours",e,()=>this.call("number","set_value","timer",{value:e}),()=>this.mat?.hours)}schedule(t){this.run("schedule",t,()=>this.call("switch",t?"turn_on":"turn_off","schedule"),()=>this.mat?.schedule.on)}start(t){this.run("start",t,()=>this.call("time","set_value","start",{time:`${t}:00`}),()=>this.mat?.schedule.start)}duration(t){this.later("duration",t,()=>this.call("number","set_value","duration",{value:t}),()=>this.mat?.schedule.hours)}repeat(t){this.run("repeat",t,()=>this.call("select","select_option","repeat",{option:t}),()=>this.mat?.schedule.repeat)}stage(t,e){let i=Math.min(Vt,Math.max(w,e)),s=`stage${t+1}`;this.later(`stage${t}`,i,()=>this.call("number","set_value",s,{value:H(i,this.mat.unit)}),()=>this.mat?.stages[t])}displayUnit(t){this.run("unit",t,()=>this.call("select","select_option","unit",{option:t==="°C"?"celsius":"fahrenheit"}),()=>this.mat?.displayUnit)}quickLook(t){this.run("quickLook",t,()=>this.call("select","select_option","quickLook",{option:t}),()=>this.mat?.quickLook)}refresh(){this.run("refresh",!0,()=>this.call("button","press","refresh"))}coldSwitch(t){let e=this.coldConfig?.automation;e&&(q("light"),this.coldOps.run("on",t,()=>this.hass.callService("automation",t?"turn_on":"turn_off",{entity_id:e}),()=>this.cold?.on))}coldNumber(t,e){let i=this.coldConfig?.[t];i&&this.later(t,e,()=>this.hass.callService("input_number","set_value",{entity_id:i,value:e}),()=>this.cold?.[t]?.value,this.coldOps)}};var ns=r=>(Math.round(r*10)/10).toString();function si(r,t){let e=t*(.86+.14*t);return[100+(r-.5)*2*(66+34*e),64*e]}var oi=(r,t=!1)=>`M${r.map(([e,i])=>`${ns(e)} ${ns(i)}`).join("L")}${t?"Z":""}`;function ls(r){let i=[],s=[[.07,.11,180],[.9299999999999999,.11,270],[.9299999999999999,.89,0],[.07,.89,90]];for(let[o,n,a]of s)for(let l=0;l<=6;l++){let u=(a+l*15)*Math.PI/180,[c,d]=si(o+.07*Math.cos(u),n+.11*Math.sin(u));i.push([c,d+r])}return oi(i,!0)}var xe=9,Bt=3.5,cs=(r,t)=>(r+(r%2?-1:1)*Math.cos(2*Math.PI*Bt*t)/2)/xe;function Mo(){let r="";for(let t=0;t<=xe;t++)r+=oi(Array.from({length:43},(e,i)=>si(cs(t,i/42),i/42)));return r}function as(r){let t="";for(let e=0;e<xe;e++)for(let i=(e%2?-.5:-1)/Bt;i<1;i+=1/Bt){let s=[(e+.5)/xe,i+.5/Bt],o=n=>Array.from({length:7},(a,l)=>{let u=i+l/6/Bt;return si(s[0]+(cs(n,u)-s[0])*r,s[1]+(u-s[1])*r)});t+=oi([...o(e),...o(e+1).reverse()],!0)}return t}var we=ls(0),Lo=ls(8),Po=Mo(),Ho=[as(.86),as(.6)],ri=(r,t)=>`M${r} 24c${7*t} -7 ${-7*t} -14 0 -22s${-7*t} -14 0 -22`;function us(r){return p`<svg class="picture" viewBox="0 0 200 72" aria-hidden="true" focusable="false" style=${`--warmth:${r.warmth.toFixed(3)}`}>
    <defs>
      <radialGradient id="pad-halo"><stop class="heat-stop" offset="0" stop-opacity=".7"></stop><stop class="heat-stop" offset=".55" stop-opacity=".26"></stop><stop class="heat-stop" offset="1" stop-opacity="0"></stop></radialGradient>
      <radialGradient id="pad-shadow"><stop offset=".35" stop-color="#000" stop-opacity=".38"></stop><stop offset="1" stop-color="#000" stop-opacity="0"></stop></radialGradient>
      <radialGradient id="pad-glow" cy=".55" r=".62"><stop class="heat-stop deep" offset="0" stop-opacity=".95"></stop><stop class="heat-stop deep" offset=".6" stop-opacity=".55"></stop><stop class="heat-stop" offset="1" stop-opacity=".12"></stop></radialGradient>
      <linearGradient id="pad-cover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fa4aa"></stop><stop offset="1" stop-color="#bcc0c5"></stop></linearGradient>
      <clipPath id="pad-top"><path d=${we}></path></clipPath>
    </defs>
    <ellipse cx="100" cy="70" rx="116" ry="13" fill="url(#pad-shadow)"></ellipse>
    <ellipse class="aura" cx="100" cy="34" rx="130" ry="54" fill="url(#pad-halo)"></ellipse>
    <path class="under" d=${Lo}></path>
    <path fill="url(#pad-cover)" d=${we}></path>
    <g clip-path="url(#pad-top)">
      ${Ho.map(t=>M`<path class="puff" d=${t}></path>`)}
      <path class="glow" fill="url(#pad-glow)" d=${we}></path>
      <path class="seam" d=${Po}></path>
    </g>
    <path class="binding" d=${we}></path>
    ${r.warming?M`<g class="ripples">${[ri(58,1),ri(100,1),ri(142,-1)].map((t,e)=>M`<path style=${`animation-delay:${-e*.8}s`} d=${t}></path>`)}</g>`:null}
  </svg>`}var hs=f`
  .picture { display: block; width: 100%; height: auto; overflow: visible; }
  .heat-stop { stop-color: var(--catmat-heat-light); }
  .heat-stop.deep { stop-color: var(--catmat-heat); }
  .aura { opacity: var(--warmth); }
  .under { fill: #65686d; }
  .puff { fill: #fff; opacity: .17; }
  .seam { fill: none; stroke: #4d5157; stroke-width: .9; opacity: .5; }
  .binding { fill: none; stroke: #d5d8dc; stroke-width: 1.6; opacity: .55; }
  .glow { opacity: calc(var(--warmth) * .85); }
  .ripples path { fill: none; stroke: var(--catmat-heat); stroke-width: 2.6; stroke-linecap: round; opacity: .55; }
  @media (prefers-reduced-motion: no-preference) {
    .ripples path { animation: rise 2.4s ease-in-out infinite; }
    .aura, .glow { transition: opacity 600ms var(--lu-ease); }
  }
  @keyframes rise { 0% { transform: translateY(7px); opacity: 0; } 45% { opacity: .65; } 100% { transform: translateY(-7px); opacity: 0; } }
`;var ai=[{value:"schedule",label:"Schedule"},{value:"sleep",label:"Sleep"},{value:"bed",label:"Bed"}],Ro=[ai[0],{value:"cold",label:"Too cold"},...ai.slice(1)],Oo={below:"Too cold is below",temperature:"Warm to",hours:"For"},ni=["First hour","Step 2","Step 3","Step 4"],Io="M19,13H5V11H19V13Z",No="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",Do=[{value:"never",label:"Never"},{value:"5_min",label:"5"},{value:"10_min",label:"10"},{value:"30_min",label:"30"},{value:"60_min",label:"60 min"}],$e=r=>r.detail.value;function Uo(r,t){let{ops:e,hass:i}=r,s={on:r.shown("schedule",t.schedule.on),start:r.shown("start",t.schedule.start),hours:r.shown("duration",t.schedule.hours),repeat:r.shown("repeat",t.schedule.repeat)},o=!t.usable;return p`
    <catmat-lu-setting heading="Use the schedule" ?busy=${e.pending("schedule")} error=${e.error("schedule")}>
      <catmat-lu-switch label="Use the schedule" .checked=${I(s.on)} ?busy=${e.pending("schedule")} ?disabled=${o}
        @lu-change=${n=>r.schedule(n.detail.value)}></catmat-lu-switch>
    </catmat-lu-setting>
    <catmat-lu-setting heading="Starts at" ?busy=${e.pending("start")} error=${e.error("start")}>
      <input type="time" aria-label="Start time" .value=${I(s.start??"")} ?disabled=${o}
        @change=${n=>{let a=n.target.value;a&&r.start(a)}} />
    </catmat-lu-setting>
    <catmat-lu-stepper label="Runs for" unit="h" .value=${I(s.hours??8)} min=${xt} max=${$t} ?disabled=${o} error=${e.error("duration")}
      @lu-change=${n=>r.duration(n.detail.value)}></catmat-lu-stepper>
    <catmat-lu-setting heading="Repeat" ?busy=${e.pending("repeat")} error=${e.error("repeat")}>
      <catmat-lu-choice label="Repeat" .options=${[{value:"daily",label:"Every day"},{value:"once",label:"Once"}]} .value=${I(s.repeat??"")}
        ?disabled=${o} @lu-change=${n=>r.repeat($e(n))}></catmat-lu-choice>
    </catmat-lu-setting>
    <p class="sentence">${t.reachable?Xr(i,s):"The bed is out of reach, so its schedule cannot be read"}</p>`}function qo(r,t){let e=t.stages.map((s,o)=>r.shown(`stage${o}`,s)),i=s=>s===null?40:25+75*(s-w)/(Vt-w);return p`
    <p class="intro">Sleep starts warm, steps down and turns off after 8 hours.</p>
    <div class="stairs" aria-hidden="true">
      ${e.map((s,o)=>p`<div><span>${s===null?"–":L(s,t.unit)}</span><i style=${`height:${i(s)}%`}></i><small>${o+1}</small></div>`)}
    </div>
    ${e.map((s,o)=>{let n=l=>s!==null&&r.stage(o,s+l),a=!t.usable||s===null;return p`<catmat-lu-setting heading=${ni[o]} ?busy=${r.ops.pending(`stage${o}`)} error=${r.ops.error(`stage${o}`)}>
        <span class="temp-row">
          <catmat-lu-button icon-only icon=${Io} label=${`Lower ${ni[o]}`} ?disabled=${a||s<=w} @click=${()=>n(-1)}></catmat-lu-button>
          <output>${s===null?"–":`${H(s,t.unit)}${t.unit}`}</output>
          <catmat-lu-button icon-only icon=${No} label=${`Raise ${ni[o]}`} ?disabled=${a||s>=Vt} @click=${()=>n(1)}></catmat-lu-button>
        </span>
      </catmat-lu-setting>`})}`}function ds(r,t,e,i){return r.roles.quickLook?p`<catmat-lu-setting stack heading=${e} detail=${i}
    ?busy=${r.ops.pending("quickLook")} error=${r.ops.error("quickLook")}>
    <catmat-lu-choice label="Measure while off, every so many minutes" .options=${Do} .value=${I(r.shown("quickLook",t.quickLook)??"")}
      ?disabled=${!t.usable} @lu-change=${s=>r.quickLook($e(s))}></catmat-lu-choice>
  </catmat-lu-setting>`:h}function Vo(r){history.pushState(null,"",r),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function Bo(r,t,e,i){let{coldOps:s,hass:o}=r,n=s.shown("on",e.on),a=!!o.panels?.flow,l=a?"/flow":e.id===null?null:`/config/automation/edit/${encodeURIComponent(e.id)}`;return p`
    ${e.lost.length?p`<p class="sentence">Missing or unavailable: ${e.lost.map(u=>u.entity).join(", ")}</p>`:h}
    ${r.shown("quickLook",t.quickLook)==="never"?ds(r,t,"Turn on “Measure while off”","The bed is never measured while off, so it cannot tell when it is too cold"):h}
    ${n===null?h:p`<catmat-lu-setting heading="Warm it up when it gets too cold" ?busy=${s.pending("on")} error=${s.error("on")}>
      <catmat-lu-switch label="Warm it up when it gets too cold" .checked=${I(n)} ?busy=${s.pending("on")}
        @lu-change=${u=>r.coldSwitch(u.detail.value)}></catmat-lu-switch>
    </catmat-lu-setting>`}
    ${ge.map(u=>{let c=e[u];return c===null?h:p`<catmat-lu-stepper label=${Oo[u]} unit=${c.unit||(u==="hours"?"h":t.unit)}
        min=${c.min} max=${c.max} step=${c.step} .value=${I(s.shown(u,c.value))} error=${s.error(u)}
        @lu-change=${d=>r.coldNumber(u,d.detail.value)}></catmat-lu-stepper>`})}
    <p class="intro">${Kr(o,t,e.lastAt,Date.now())}</p>
    ${o.user?.is_admin&&l!==null?p`<catmat-lu-button class="edit" kind="quiet" icon="mdi:open-in-new" @click=${()=>i(l)}>${a?"Open Flow":"Open the automation"}</catmat-lu-button>`:h}`}function Fo(r,t){let e=r.shown("unit",t.displayUnit);return p`
    ${ds(r,t,"Measure while off","Switches the bed on for two seconds to read it")}
    ${r.roles.unit?p`<catmat-lu-setting heading="Its own display" ?busy=${r.ops.pending("unit")} error=${r.ops.error("unit")}>
      <catmat-lu-choice class="units" label="Unit on the bed's display" .options=${[{value:"°F",label:"°F"},{value:"°C",label:"°C"}]} .value=${I(e??"")}
        ?disabled=${!t.usable} @lu-change=${i=>r.displayUnit($e(i))}></catmat-lu-choice>
    </catmat-lu-setting>`:h}
    <catmat-lu-setting heading="Connection" detail=${Br(t.link)}></catmat-lu-setting>
    ${r.roles.powerCut?p`<catmat-lu-setting heading="Last power cut" detail=${zr(r.hass,t.powerCut,Date.now())}></catmat-lu-setting>`:h}
    ${r.roles.refresh?p`
      <catmat-lu-button class="check" fill icon="mdi:refresh" ?loading=${r.ops.pending("refresh")} @click=${()=>r.refresh()}>Check now</catmat-lu-button>
      ${r.ops.error("refresh")?p`<p class="error" role="alert">${r.ops.error("refresh")}</p>`:h}`:h}`}function ps(r,t,e,i,s,o){let{cold:n}=r,a=i==="cold"&&!n?"schedule":i,l=c=>{o(),Vo(c)},u=(c,d)=>p`<div class="panel" role="tabpanel" data-tab=${c} ?inert=${a!==c} ?data-off=${a!==c}>${e?d():h}</div>`;return p`<catmat-lu-sheet engine="native" .history=${!1} .open=${e} heading="Bed settings"
    @lu-close=${c=>{c.stopPropagation(),o()}}>
    <div class="settings">
      <catmat-lu-choice as="tab" label="Settings" .options=${n?Ro:ai} .value=${a} @lu-change=${c=>{c.stopPropagation(),s($e(c))}}></catmat-lu-choice>
      <div class="panels">
        ${u("schedule",()=>Uo(r,t))}
        ${n?u("cold",()=>Bo(r,t,n,l)):h}
        ${u("sleep",()=>qo(r,t))}
        ${u("bed",()=>Fo(r,t))}
      </div>
    </div>
  </catmat-lu-sheet>`}var ms=f`
  .units { min-width: 112px; }
  .settings { display: grid; gap: var(--lu-space-4); color: var(--lu-ink); font-family: var(--lu-font); }
  .panels { display: grid; }
  .panel { grid-area: 1 / 1; display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
  .panel[data-off] { visibility: hidden; }
  input[type="time"] { min-height: var(--lu-target); box-sizing: border-box; padding: 0 var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-control); background: var(--lu-tile); color: var(--lu-ink); font: inherit; font-size: var(--lu-type-body); }
  .sentence, .intro { margin: 0; font-size: var(--lu-type-label); line-height: 1.45; color: var(--lu-ink-2); }
  .sentence { color: var(--lu-ink); }
  .stairs { display: grid; grid-template-columns: repeat(4, 1fr); align-items: end; gap: var(--lu-space-2); height: 128px; font-variant-numeric: tabular-nums; font-size: var(--lu-type-label); }
  .stairs div { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 2px; height: 100%; min-width: 0; }
  .stairs i { width: 100%; max-height: calc(100% - 3.2em); border-radius: var(--lu-radius-control) var(--lu-radius-control) 0 0; background: color-mix(in srgb, var(--catmat-heat) 45%, transparent); border-top: 3px solid var(--catmat-heat); box-sizing: border-box; }
  .stairs small { font-size: var(--lu-type-caption); color: var(--lu-ink-2); }
  .temp-row { display: inline-flex; align-items: center; justify-content: flex-end; gap: var(--lu-space-2); }
  output { min-width: 3.6em; text-align: center; font-variant-numeric: tabular-nums; font-weight: 600; }
  .check { align-self: stretch; }
  .edit { align-self: center; }
  .error { margin: 0; font-size: var(--lu-type-label); }
`;var fs=18;function zo(r){return!r.reachable||!r.power||r.measuredC===null?0:Math.min(1,Math.max(.08,(r.measuredC-fs)/(x-fs)))}var gs=r=>r.replace(/(\d) (?=(?:[AP]M|h)\b)/g,"$1 "),ke=class extends _{constructor(){super();this.ctl=new _e;this.stopWatching=[];this.config=void 0,this.open=!1,this.tab="schedule"}static{this.properties={config:{state:!0},open:{state:!0},tab:{state:!0}}}static getConfigElement(){return document.createElement("catmat-card-editor")}static getStubConfig(e){return{entity:Object.values(e.entities??{}).find(s=>s?.platform==="catmat"&&s.entity_id.startsWith("climate."))?.entity_id??""}}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config={...e},this.sync()}set hass(e){this.latest=e,this.sync()}get hass(){return this.latest}sync(){this.latest&&this.config?.entity&&this.ctl.update(this.latest,this.config.entity,this.config.too_cold)}getCardSize(){return 12}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this.stopWatching=[this.ctl.subscribe(()=>this.requestUpdate()),je(this,e=>this.ctl.setVisible(e))],this.sync()}disconnectedCallback(){super.disconnectedCallback();for(let e of this.stopWatching)e();this.stopWatching=[],this.open=!1,this.ctl.dispose()}art(e,i){let s=this.config?.image,o=zo(e);return s?.startsWith("data:image/webp;base64,")?p`<span class="glow" style=${`opacity:${o}`}></span><img class=${this.config.image_fit==="cover"?"cover":"contain"} src=${s} alt="" draggable="false" />`:us({warmth:o,warming:i&&e.reachable&&e.link!=="reconnecting"&&me(e)})}toggle(e,i,s,o,n){let a=this.ctl.shown(e,n[e]);if(a===null)return h;let l=this.ctl.ops.pending(e);return p`<button type="button" class=${`tile ${e}`} aria-pressed=${String(a)} aria-busy=${String(l)} ?disabled=${!n.usable} @click=${()=>this.ctl[e](!a)}>
      <span class="tile-icon">${l?p`<span class="spin" aria-hidden="true"></span>`:v(i)}</span>
      <span class="tile-text"><span class="tile-title">${s}</span><span class="tile-line">${o}</span></span>
    </button>`}controls(e,i){let{ctl:s}=this,{ops:o}=s,n=s.shown("power",e.power),a=s.shown("hours",e.hours),l={on:s.shown("schedule",e.schedule.on),start:s.shown("start",e.schedule.start),hours:s.shown("duration",e.schedule.hours),repeat:s.shown("repeat",e.schedule.repeat)},u=s.backC,c=u===null?`${L(x,e.unit)} for a quick warm up`:`${L(x,e.unit)}, then back to ${L(u,e.unit)}`,d=o.error("fast")||o.error("sleep");return p`
      ${e.reachable?p`<div class="main">
        <catmat-lu-button fill kind=${n||Yr(l,i)?"secondary":"primary"} icon=${n?"mdi:power":"mdi:fire"}
          ?loading=${o.pending("power")} ?disabled=${!e.usable} @click=${()=>s.power(!n)}>${n?"Turn off":"Warm the bed"}</catmat-lu-button>
        ${o.error("power")?p`<p class="error" role="alert">${o.error("power")}</p>`:h}
      </div>`:h}
      ${e.fast!==null||e.sleep!==null?p`<div class="toggles">
        ${this.toggle("fast","mdi:lightning-bolt","Fast heat",c,e)}
        ${this.toggle("sleep","mdi:weather-night","Sleep","Cooler in steps, 8 hours",e)}
      </div>`:h}
      ${d?p`<p class="error" role="alert">${d}</p>`:h}
      ${!s.roles.timer||!e.reachable||a===null?h:p`<catmat-lu-hours class="hours"
        label=${n&&e.endsAt!==null?`Off at ${P(s.hass,e.endsAt)}`:"Runs for"} unit="h"
        decrease-label="One hour less," increase-label="One hour more,"
        .value=${I(a)} min=${xt} max=${$t} ?disabled=${!e.usable} error=${o.error("hours")}
        @lu-change=${m=>s.hours(m.detail.value)}></catmat-lu-hours>`}
      ${s.roles.schedule?p`<button type="button" class="row schedule" @click=${()=>this.show("schedule")}>
        ${v("mdi:calendar-clock")}<span class="row-text">${e.reachable?p`<span class="row-label">Schedule</span><span>${gs(Gr(s.hass,l))}</span>`:p`<span>Schedule</span>`}</span>${v("mdi:chevron-right")}
      </button>`:h}
      ${s.cold?this.tooCold(s.cold,e):h}`}tooCold(e,i){let{ctl:s}=this,{coldOps:o}=s,n=o.shown("on",e.on),a=jr(s.hass,e,{on:n,never:s.shown("quickLook",i.quickLook)==="never",running:s.byCold,endsAt:i.endsAt,unit:i.unit}),l=o.error("on");return p`<div class="cold-cell">
      <div class="row cold">
        <button type="button" class="cold-open" @click=${()=>this.show("cold")}>
          ${v("mdi:snowflake-thermometer")}<span class="row-text"><span class="row-label">${a.label}</span><span>${gs(a.value)}</span></span>
        </button>
        ${n===null||e.lost.length?h:p`<catmat-lu-switch label="Warm it up when it gets too cold" .checked=${I(n)} ?busy=${o.pending("on")}
          @lu-change=${u=>s.coldSwitch(u.detail.value)}></catmat-lu-switch>`}
      </div>
      ${l?p`<p class="error" role="alert">${l}</p>`:h}
    </div>`}notice(e){let i=e.link==="no_controls";return!i&&!(e.link==="enabling"&&this.ctl.slowStart)?h:p`<div class="notice" role="status">
      <p>${i?"The bed is online but does not take commands yet. Home Assistant keeps trying":"Still getting the buttons ready"}</p>
      ${this.ctl.roles.refresh?p`<catmat-lu-button icon="mdi:refresh" ?loading=${this.ctl.ops.pending("refresh")} @click=${()=>this.ctl.refresh()}>Try again</catmat-lu-button>`:h}
      ${this.ctl.ops.error("refresh")?p`<p class="error" role="alert">${this.ctl.ops.error("refresh")}</p>`:h}
    </div>`}show(e){this.tab=e,this.open=!0}render(){let{config:e,ctl:i}=this,s=i.mat;if(!e||!this.latest)return h;let o=this.latest.states[e.entity];if(!s||!o)return p`<ha-card><catmat-lu-root mode="card"><p class="empty">Pick the bed in this card's settings.</p></catmat-lu-root></ha-card>`;let n=Date.now(),a=Ur(i.hass,s,n,i.backC),l=e.name||String(o.attributes.friendly_name??"Cat bed"),u=i.shown("power",s.power),c=!s.reachable;return p`<ha-card><catmat-lu-root mode="card">
      <div class="wrap" data-link=${s.link}>
        <div class="layout">
          <header>
            <span class="name">${l}</span>
            <catmat-lu-button kind="quiet" icon-only icon="mdi:cog" label="Bed settings" @click=${()=>this.show(this.tab)}></catmat-lu-button>
          </header>
          <catmat-dial class="dial"
            .value=${c?null:i.shown("target",s.targetC)} .measured=${s.measuredC} .caption=${Vr(i.hass,s,n)} .unit=${s.unit} .on=${!c&&u}
            .disabled=${!s.usable} .pending=${i.ops.pending("target")} .stepping=${i.stepping} .error=${i.ops.error("target")} .art=${this.art(s,u)}
            @catmat-set=${d=>i.target(d.detail.value)}
            @catmat-step=${d=>i.stepTarget(d.detail.by)}></catmat-dial>
          <div class="side" ?data-gone=${c} ?data-cold=${i.cold!==null}>
            <div class="words">
              <h2 aria-live="polite">${a.headline}</h2>
              <p class="line">${a.line}</p>
              ${this.notice(s)}
            </div>
            <div class="controls">${this.controls(s,n)}</div>
          </div>
          ${i.dayRoles?p`<catmat-day class="day" .hass=${i.hass} .series=${i.series} .revision=${i.seriesAt} .unit=${s.unit} .sensorUnit=${i.day().unit} .targetC=${s.targetC} .now=${n}></catmat-day>`:h}
        </div>
      </div>
      ${ps(i,s,this.open,this.tab,d=>this.tab=d,()=>this.open=!1)}
    </catmat-lu-root></ha-card>`}static{this.styles=[ms,f`
      :host { display: block; --catmat-heat-light: var(--state-climate-heat-color, #ff8100); --catmat-heat: color-mix(in srgb, var(--catmat-heat-light) 76%, var(--primary-text-color)); --catmat-quiet: color-mix(in srgb, var(--primary-text-color) 52%, transparent); }
      ha-card { display: block; height: 100%; overflow: hidden; }
      .wrap { container: catmat / inline-size; }
      .layout { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "head" "dial" "side" "day"; gap: var(--lu-space-3); padding: var(--lu-space-2) var(--lu-space-4) var(--lu-space-4); }
      header { grid-area: head; display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-2); min-height: var(--lu-target); margin-bottom: calc(-1 * var(--lu-space-2)); }
      .name { min-width: 0; overflow-wrap: anywhere; font-size: var(--lu-type-label); line-height: 1.4; color: var(--lu-ink-2); }
      header catmat-lu-button { flex: none; margin-right: calc(-1 * var(--lu-space-2)); }
      .dial { grid-area: dial; }
      .side { grid-area: side; display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
      .words { text-align: center; min-width: 0; }
      h2 { margin: 0; font-size: var(--lu-type-title); font-weight: 650; line-height: 1.2; letter-spacing: -0.01em; overflow-wrap: anywhere; }
      .line { margin: var(--lu-space-1) 0 0; min-height: 1.45em; font-size: var(--lu-type-body); line-height: 1.45; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; text-wrap: balance; }
      .notice { display: grid; justify-items: center; gap: var(--lu-space-2); margin-top: var(--lu-space-3); padding: var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); background: var(--lu-tile); }
      .notice p { margin: 0; font-size: var(--lu-type-label); line-height: 1.45; }
      .controls { display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
      catmat-lu-button[fill] { width: 100%; }
      .toggles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-2); }
      .tile { display: flex; flex-direction: column; align-items: flex-start; gap: var(--lu-space-2); min-height: var(--lu-row); padding: var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); background: var(--lu-tile); color: var(--lu-ink); font: inherit; text-align: start; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .tile[aria-pressed="true"] { border-color: var(--catmat-heat); box-shadow: inset 0 0 0 1px var(--catmat-heat); background: color-mix(in srgb, var(--catmat-heat-light) 16%, var(--lu-tile)); }
      .tile:active:not(:disabled) { scale: var(--lu-scale-pressed); }
      .tile:disabled { cursor: not-allowed; opacity: var(--lu-material-disabled-opacity); }
      .tile-icon { display: grid; place-items: center; width: 24px; height: 24px; --mdc-icon-size: 24px; }
      .tile[aria-pressed="true"] .tile-icon { color: var(--catmat-heat); }
      .tile-icon svg, .row > svg, .cold-open > svg { width: 24px; height: 24px; fill: currentColor; }
      .tile-text { display: grid; gap: 2px; min-width: 0; max-width: 100%; }
      .tile-title { font-size: var(--lu-type-body); font-weight: 600; line-height: 1.25; }
      .tile-line { font-size: var(--lu-type-label); line-height: 1.35; color: var(--lu-ink-2); overflow-wrap: anywhere; text-wrap: balance; font-variant-numeric: tabular-nums; }
      .tile[aria-pressed="true"] .tile-line { color: var(--lu-ink); }
      .spin { width: 18px; height: 18px; box-sizing: border-box; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; }
      .row { display: flex; align-items: center; gap: var(--lu-space-3); min-height: 58px; box-sizing: border-box; padding: var(--lu-space-1) var(--lu-space-3) var(--lu-space-1) var(--lu-space-4); border: 1px solid var(--lu-edge); border-radius: calc(var(--lu-target) / 2 + 5px); background: var(--lu-tile); color: var(--lu-ink); font: inherit; font-size: var(--lu-type-label); line-height: 1.3; text-align: start; --mdc-icon-size: 24px; }
      /* The too-cold cell is one cell with two controls: the words (open its settings) and the switch. */
      .row.cold { padding-block: 0; padding-left: 0; }
      .cold-cell { display: flex; flex-direction: column; gap: var(--lu-space-2); min-width: 0; }
      .cold-cell > .row { flex: 1 0 auto; }
      .cold-open { display: flex; flex: 1 1 auto; align-self: stretch; align-items: center; gap: var(--lu-space-3); min-width: 0; padding: var(--lu-space-1) 0 var(--lu-space-1) var(--lu-space-4); border: 0; border-radius: inherit; background: none; color: inherit; font: inherit; text-align: start; }
      :is(button.row, .cold-open) { cursor: pointer; -webkit-tap-highlight-color: transparent; }
      :is(button.row, .cold-open) > * { flex: none; }
      .row-text { display: grid; min-width: 0; font-weight: 600; overflow-wrap: anywhere; text-wrap: balance; font-variant-numeric: tabular-nums; }
      :is(.row, .cold-open) > .row-text { flex: 1 1 auto; }
      .row-label { font-weight: 400; color: var(--lu-ink-2); }
      :is(button.row, .cold-open):active { background: var(--lu-material-press-wash); }
      :is(.tile, button.row, .cold-open):focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
      .day { grid-area: day; }
      .error { display: block; margin: 0; font-size: var(--lu-type-label); line-height: 1.4; color: var(--lu-ink); }
      .empty { margin: 0; padding: var(--lu-space-5); }
      /* Values that are only remembered are dimmed; a bed that cannot be reached is greyed. */
      /* Dimming never touches words or the arc: they still have to be read. */
      [data-link="reconnecting"] .dial { filter: saturate(0.5); --catmat-art-dim: 0.6; }
      [data-link="reconnecting"] .words h2 { color: var(--lu-ink-2); }
      :is([data-link="no_power"], [data-link="no_wifi"], [data-link="offline"]) .dial { filter: grayscale(1); --catmat-art-dim: 0.6; }
      @container catmat (min-width: 560px) {
        .layout { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "head head" "dial side" "day day"; column-gap: var(--lu-space-5); }
        .dial, .side { align-self: center; }
        .words { text-align: start; }
        .notice { justify-items: start; }
        .day { --catmat-strip: 110px; }
      }
      /* The buttons pair up in two columns with the same edges in every row, centred to the dial. With "too cold"
         they group by meaning: a row of three about this run, then the two things that happen by themselves. */
      @container catmat (min-width: 900px) {
        .layout { grid-template-columns: minmax(0, 340px) minmax(0, 1fr); column-gap: var(--lu-space-6); }
        .side { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-3); }
        .controls, .toggles { display: contents; }
        .words { grid-area: 1 / 1; align-self: center; }
        .main { grid-area: 1 / 2; align-self: center; }
        .tile.fast { grid-area: 2 / 1; }
        .tile.sleep { grid-area: 2 / 2; }
        .tile:only-child { grid-column: 1 / -1; }
        .hours { grid-area: 3 / 1; }
        .schedule { grid-area: 3 / 2; }
        .error { grid-column: 1 / -1; }
        .side[data-gone] .words { grid-column: 1 / -1; }
        .side[data-gone]:not([data-cold]) .schedule, .side:not([data-cold]) .controls:not(:has(.hours)) .schedule { grid-column: 1 / -1; }
        .side[data-cold] { grid-template-columns: repeat(6, minmax(0, 1fr)); }
        .side[data-cold] { --catmat-hours-radius: var(--lu-radius-tile); }
        .side[data-cold] .words { grid-area: 1 / 1 / 2 / 4; }
        .side[data-cold][data-gone] .words { grid-column: 1 / -1; }
        .side[data-cold] .main { grid-area: 1 / 4 / 2 / 7; }
        .side[data-cold] .tile.fast { grid-area: 2 / 1 / 3 / 3; }
        .side[data-cold] .tile.sleep { grid-area: 2 / 3 / 3 / 5; }
        .side[data-cold] .tile:only-child { grid-column: 1 / 5; }
        .side[data-cold] .hours { grid-area: 2 / 5 / 3 / 7; }
        .side[data-cold] .controls:not(:has(.hours)) .tile.fast { grid-column: 1 / 4; }
        .side[data-cold] .controls:not(:has(.hours)) .tile.sleep { grid-column: 4 / 7; }
        .side[data-cold] .schedule { grid-area: 3 / 1 / 4 / 4; }
        .side[data-cold] .cold-cell { grid-area: 3 / 4 / 4 / 7; }
        .side[data-cold] .controls:not(:has(.schedule)) .cold-cell { grid-column: 1 / -1; }
        /* A refusal under the switch does not stretch the schedule beside it. */
        .side[data-cold] .controls:has(.cold-cell .error) .schedule { align-self: start; }
      }
      @media (hover: hover) and (pointer: fine) { :is(.tile, button.row, .cold-open):hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); } }
      @media (prefers-reduced-motion: no-preference) {
        .spin { animation: turn 0.9s linear infinite; }
      }
      @keyframes turn { to { rotate: 1turn; } }
      @media (forced-colors: active) { .tile[aria-pressed="true"] { border: 3px solid Highlight; } }
    `]}};var rt=r=>(Math.round(r*100)/100).toString();function bs(r){let t=[];for(let n of r)(!t.length||n[0]-t[t.length-1][0]>.01)&&t.push(n);let e=t.slice(1).map((n,a)=>n[0]-t[a][0]),i=t.slice(1).map((n,a)=>(n[1]-t[a][1])/e[a]),s=t.map((n,a)=>{let l=i[a-1],u=i[a];if(l===void 0)return u??0;if(u===void 0)return l;if(l*u<=0)return 0;let c=2*e[a]+e[a-1],d=e[a]+2*e[a-1];return(c+d)/(c/l+d/u)}),o=t.length?`M${rt(t[0][0])} ${rt(t[0][1])}`:"";for(let n=0;n+1<t.length;n++){let[a,l]=t[n],[u,c]=t[n+1],d=e[n]/3;o+=`C${rt(a+d)} ${rt(l+s[n]*d)} ${rt(u-d)} ${rt(c-s[n+1]*d)} ${rt(u)} ${rt(c)}`}return t.length===1&&(o+="h0.01"),{d:o,first:t[0]?.[0]??0,last:t[t.length-1]?.[0]??0,at(n){let a=0;for(;a+2<t.length&&n>t[a+1][0];)a++;if(t.length<2)return t[0]?.[1]??0;let l=e[a],u=Math.min(1,Math.max(0,(n-t[a][0])/l)),c=u*u,d=c*u;return(2*d-3*c+1)*t[a][1]+(d-2*c+u)*l*s[a]+(3*c-2*d)*t[a+1][1]+(d-c)*l*s[a+1]}}}var Wo=8e3,kt=15*6e4,jo={warm:"warm",off:"off",no_power:"no power",no_wifi:"no Wi-Fi",offline:"not connected"},Ko={no_power:"No power",no_wifi:"Off Wi-Fi",offline:"No contact"},li=20,ci=78,Yo=15,Se=class extends _{constructor(){super();this.list=[];this.drawn={runs:[],breaks:[],quiet:[],warm:[]};this.lines=[];this.range=null;this.at=null;this.drag=null;this.x=0;this.frame=0;this.down=e=>{!e.isPrimary||e.button!==0||!this.series||(this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,held:!1},e.pointerType!=="touch"&&(this.hold(e),this.showAt(e.clientX)))};this.move=e=>{let i=this.drag;if(i?.id===e.pointerId){if(!i.held){let s=Math.abs(e.clientX-i.x),o=Math.abs(e.clientY-i.y);if(o>8&&o>=s&&(this.drag=null),s<=8||s<=o)return;this.hold(e)}this.x=e.clientX,this.frame||=requestAnimationFrame(()=>{this.frame=0,this.showAt(this.x)})}};this.up=e=>{this.drag?.id===e.pointerId&&(cancelAnimationFrame(this.frame),this.frame=0,this.showAt(e.clientX),this.drag=null,this.returnLater())};this.cancel=e=>{this.drag?.id===e.pointerId&&(cancelAnimationFrame(this.frame),this.frame=0,this.drag=null,this.returnLater())};this.key=e=>{if(!this.series)return;let i=this.at??this.now,s={ArrowLeft:i-kt,ArrowDown:i-kt,ArrowRight:i+kt,ArrowUp:i+kt,PageDown:i-4*kt,PageUp:i+4*kt,Home:this.now-k,End:this.now,Escape:this.now}[e.key];s!==void 0&&(e.preventDefault(),this.show(s>=this.now?null:s),this.returnLater())};this.series=null,this.revision=0,this.hass=void 0,this.unit="°C",this.sensorUnit="°C",this.targetC=null,this.now=0}static{this.properties={series:{attribute:!1},revision:{attribute:!1},hass:{attribute:!1},unit:{attribute:!1},sensorUnit:{attribute:!1},targetC:{attribute:!1},now:{attribute:!1}}}willUpdate(e){if(!["series","revision","now","sensorUnit","targetC"].some(a=>e.has(a)))return;let i=this.now-k;this.list=this.series?is(this.series,i,this.now,this.sensorUnit):[],this.drawn=this.series?ss(this.list,i,this.now,this.targetC):{runs:[],breaks:[],quiet:[],warm:[]};let s=1/0,o=-1/0;for(let a of this.drawn.runs)for(let{c:l}of a)s=Math.min(s,l),o=Math.max(o,l);let n=Math.max(0,Yo-(o-s))/2;this.range=s>o?null:{min:s,max:o,low:s-n,high:o+n},this.lines=this.drawn.runs.map(a=>bs(a.map(({at:l,c:u})=>[this.x1000(l),this.y(u)])))}x1000(e){return(e-(this.now-k))/k*1e3}y(e){let{low:i,high:s}=this.range;return li+(s-e)/(s-i)*(ci-li)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.back),cancelAnimationFrame(this.frame),this.frame=0,this.drag=null,this.at=null}momentText(e){if(!this.series||!this.hass)return"";let i=ye(this.list,this.drawn,e??this.now),s=e===null?"Now":P(this.hass,e),o=i.tempC!==null?L(i.tempC,this.unit):i.kind?jo[i.kind]:"no record";return`${s}, ${o}`}sum(){if(!this.series)return"";let e=rs(this.list);return e<6e4?"Not warm":`${Pr(e)} warm`}paint(){let e=this.renderRoot,i=this.series!==null&&this.at!==null,s=this.at??this.now,o=this.x1000(s),n=e.querySelector(".cursor"),a=e.querySelector(".dot");n.style.left=a.style.left=`${o/10}%`,n.hidden=!i;let l=i?this.lines.find(d=>o>=d.first&&o<=d.last):void 0;a.hidden=!l,l&&(a.style.top=`${l.at(o)}%`,a.toggleAttribute("data-on",this.drawn.warm.some(d=>s>=d.from&&s<=d.to)));let u=this.momentText(this.at);e.querySelector(".sum").textContent=i?u:this.sum();let c=e.querySelector(".plot");c.setAttribute("aria-valuenow",String(Math.round(o/1e3*1440))),c.setAttribute("aria-valuetext",u||"Loading")}show(e){let i=ye(this.list,this.drawn,this.at??this.now).kind;this.at=e===null?null:Math.min(this.now,Math.max(this.now-k,e)),this.drag&&ye(this.list,this.drawn,this.at??this.now).kind!==i&&q("light"),this.paint()}showAt(e){let i=this.renderRoot.querySelector(".plot").getBoundingClientRect();this.show(this.now-k+(e-i.left)/i.width*k)}returnLater(){clearTimeout(this.back),this.back=setTimeout(()=>this.show(null),Wo)}hold(e){this.drag.held=!0,e.currentTarget.setPointerCapture(e.pointerId),clearTimeout(this.back)}updated(){this.paint()}ticks(){let e=this.now-k,i=new Date(e);i.setMinutes(0,0,0),i.setHours(Math.floor(i.getHours()/6)*6);let s=[];for(let o=0;o<=5;o++){let n=new Date(i);n.setHours(i.getHours()+o*6);let a=(n.getTime()-e)/k*100;a>1&&a<99&&s.push({percent:a,at:n.getTime()})}return s}plot(e){let i=c=>this.x1000(c).toFixed(1),s=this.drawn.warm.map(c=>({from:this.x1000(c.from),to:this.x1000(c.to)})),o=[0,...s.flatMap(c=>[c.from,c.to]),1e3],n=this.lines.map(c=>c.last>c.first?`${c.d}L${c.last.toFixed(2)} 100L${c.first.toFixed(2)} 100Z`:"").join(""),a=this.lines.map(c=>c.d).join(""),l=c=>M`<g class=${c} clip-path=${`url(#clip-${c})`}>
      <path class="area" fill=${`url(#fade-${c})`} d=${n}></path><path class="line" d=${a}></path></g>`,u=e.filter(c=>!this.drawn.breaks.some(d=>c.at>=d.from&&c.at<=d.to));return M`<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id="clip-on">${s.map(c=>M`<rect x=${c.from} y="-10" width=${c.to-c.from} height="120"></rect>`)}</clipPath>
        <clipPath id="clip-off">${s.concat([{from:1e3,to:1e3}]).map((c,d)=>M`<rect x=${o[d*2]} y="-10" width=${Math.max(0,o[d*2+1]-o[d*2])} height="120"></rect>`)}</clipPath>
        ${["on","off"].map(c=>M`<linearGradient id=${`fade-${c}`} class=${c} gradientUnits="userSpaceOnUse" x1="0" y1=${li} x2="0" y2="100">
          <stop class="from" offset="0"></stop><stop class="to" offset="1"></stop></linearGradient>`)}
      </defs>
      <path class="hair" d=${u.map(c=>`M${c.percent*10} 0V100`).join("")}></path>
      <path class="quiet" d=${this.drawn.quiet.map(c=>`M${i(c.from)} ${ci}L${i(c.to)} ${ci}`).join("")}></path>
      ${l("off")}${l("on")}
    </svg>`}render(){let e=this.ticks(),i=this.now-k,s=this.range,o=l=>`${H(l,this.unit)}°`,n=e.filter(l=>l.percent>=6&&l.percent<=94),a=n.at(-1)?.percent??0;return p`
      <div class="head"><span class="title">Last 24 hours</span><span class="sum"></span></div>
      <div class="plot" role="slider" tabindex="0" aria-label="Last 24 hours" aria-valuemin="0" aria-valuemax="1440"
        @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.cancel} @keydown=${this.key}>
        ${this.plot(e)}
        ${s?p`<span class="label high" style=${`bottom:calc(${100-this.y(s.max)}% + 1px)`}>${o(s.max)}</span>
          ${o(s.min)===o(s.max)?h:p`<span class="label low" style=${`top:calc(${this.y(s.min)}% + 1px)`}>${o(s.min)}</span>`}`:h}
        ${this.drawn.breaks.map(l=>l.kind?p`<span class="break" style=${`left:${(l.from-i)/k*100}%;width:${(l.to-l.from)/k*100}%`}><span>${Ko[l.kind]}</span></span>`:h)}
        <i class="cursor" hidden></i><i class="dot" hidden></i>
      </div>
      <div class="ticks" aria-hidden="true">
        ${this.hass?n.map(l=>p`<span style=${`left:${l.percent}%`}>${P(this.hass,l.at)}</span>`):h}
        ${a<=91?p`<span class=${a<=82?"end":"end tight"}>Now</span>`:h}
      </div>`}static{this.styles=f`
    :host { display: block; min-width: 0; }
    .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 var(--lu-space-3); margin-bottom: var(--lu-space-1); font-size: var(--lu-type-label); line-height: 1.4; }
    .title { color: var(--lu-ink-2); }
    .sum { margin-left: auto; font-weight: 600; font-variant-numeric: tabular-nums; }
    .plot { position: relative; height: var(--catmat-strip, 84px); touch-action: pan-y; cursor: crosshair; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
    .plot:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
    svg { display: block; width: 100%; height: 100%; }
    path { vector-effect: non-scaling-stroke; }
    .line { fill: none; stroke-width: 2.25; stroke-linecap: round; stroke-linejoin: round; }
    .on .line { stroke: var(--catmat-heat); }
    .off .line { stroke: var(--catmat-quiet); }
    stop.from { stop-color: var(--catmat-quiet); stop-opacity: 0.22; }
    .on stop.from { stop-color: var(--catmat-heat); stop-opacity: 0.34; }
    stop.to { stop-color: var(--catmat-quiet); stop-opacity: 0; }
    .on stop.to { stop-color: var(--catmat-heat); }
    .hair { fill: none; stroke: var(--lu-edge); stroke-width: 1; opacity: .5; }
    .quiet { fill: none; stroke: var(--catmat-quiet); stroke-width: 2.25; stroke-linecap: round; stroke-dasharray: 0.1 6; }
    .label { position: absolute; left: 2px; font-size: var(--lu-type-caption); line-height: 1.2; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; pointer-events: none; }
    .break { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center; container-type: inline-size; pointer-events: none; font-size: var(--lu-type-caption); color: var(--lu-ink-2); white-space: nowrap; }
    @container (max-width: 66px) { .break span { display: none; } }
    .cursor { position: absolute; top: 0; bottom: 0; width: 1px; translate: -0.5px 0; background: var(--lu-ink-2); pointer-events: none; }
    .dot { position: absolute; width: 9px; height: 9px; box-sizing: border-box; translate: -50% -50%; border-radius: 50%; border: 2px solid var(--lu-ink); background: var(--catmat-quiet); pointer-events: none; }
    .dot[data-on] { background: var(--catmat-heat); }
    [hidden] { display: none; }
    .ticks { container-type: inline-size; position: relative; height: 1.5em; font-size: var(--lu-type-caption); line-height: 1.5; color: var(--lu-ink-2); }
    .ticks span { position: absolute; translate: -50% 0; white-space: nowrap; }
    .ticks .end { right: 0; translate: 0; }
    .ticks .tight { display: none; }
    @container (min-width: 600px) { .ticks .tight { display: inline; } }
    @media (forced-colors: active) { .on .line, .off .line { stroke: CanvasText; } .on .line { stroke: Highlight; } }
  `}};var st=300,V=262,ui=240,ft=150,Ct=144,F=132,Ft=159,B=222,di=B/(x-w),Ce=r=>(Math.min(x,Math.max(w,r))-w)*di,vs=r=>{let t=(r+Ft)*Math.PI/180;return`${ft+F*Math.cos(t)} ${Ct+F*Math.sin(t)}`},St=`M${vs(0)} A${F} ${F} 0 1 1 ${vs(B)}`,Go=350,Xo=100,hi=8,Zo="M19,13H5V11H19V13Z",Qo="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",Ae=class extends _{constructor(){super();this.drag=null;this.waiting=null;this.frame=0;this.repeated=!1;this.down=e=>{if(this.disabled||this.value===null||this.drag||!e.isPrimary||e.button!==0)return;let i=e.target;if(i.matches(".grip, .hit")){if(e.pointerType==="touch"&&i.matches(".hit")){this.waiting={id:e.pointerId,x:e.clientX,y:e.clientY};return}e.preventDefault(),this.take(e,i.classList.contains("grip"))}};this.move=e=>{let i=this.waiting;if(i?.id===e.pointerId){let a=Math.abs(e.clientX-i.x),l=Math.abs(e.clientY-i.y);if(a<=hi&&l<=hi)return;this.waiting=null,a>l&&this.take(e,!1);return}let s=this.drag;if(!s||s.id!==e.pointerId||Math.hypot(e.clientX-s.x,e.clientY-s.y)<s.radius*.4)return;let o=(this.bearing(e,s)-s.offset+360)%360,n=s.degrees;s.degrees=o<=B?o:n>B/2?B:0,this.frame||=requestAnimationFrame(this.paintDrag)};this.paintDrag=()=>{this.frame=0;let e=this.drag;if(!e)return;let i=this.shownC;this.paint(e.degrees);let s=performance.now();this.shownC!==i&&s-e.lastTick>=60&&(q("light"),e.lastTick=s)};this.up=e=>{let i=this.waiting;if(i?.id===e.pointerId){if(this.waiting=null,Math.hypot(e.clientX-i.x,e.clientY-i.y)>=hi)return;this.take(e,!1)}let s=this.drag;if(s?.id!==e.pointerId)return;let o=w+Math.round(s.degrees/di),n=o!==this.value;n&&s.lastTick===-1/0&&q("light"),this.release(),this.paint(Ce(n?o:this.value??w)),n&&this.dispatchEvent(new CustomEvent("catmat-set",{detail:{value:o}}))};this.lost=e=>{e.target===e.currentTarget&&this.cancel(e)};this.cancel=e=>{e.pointerId===this.waiting?.id&&(this.waiting=null),e.pointerId===this.drag?.id&&(this.release(),this.paint())};this.stopHold=()=>{clearTimeout(this.holdDelay),clearInterval(this.holdRepeat)};this.key=e=>{if(this.disabled||this.value===null||this.drag)return;let i={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5,Home:w-this.value,End:x-this.value}[e.key];i!==void 0&&(e.preventDefault(),this.step(Math.min(x-this.value,Math.max(w-this.value,i))))};this.shownC=null;this.value=null,this.measured=null,this.unit="°C",this.on=!1,this.disabled=!1,this.pending=!1,this.stepping=!1,this.caption="",this.error="",this.art=h}static{this.properties={value:{attribute:!1},measured:{attribute:!1},unit:{attribute:!1},on:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},pending:{type:Boolean},stepping:{type:Boolean},caption:{attribute:!1},error:{attribute:!1},art:{attribute:!1}}}bearing(e,i){return(Math.atan2(e.clientY-i.y,e.clientX-i.x)*180/Math.PI-Ft+360)%360}take(e,i){if(this.value===null)return;let s=e.currentTarget,o=s.querySelector("svg").getBoundingClientRect(),n=o.width/st,a=this.drag={id:e.pointerId,x:o.left+ft*n,y:o.top+Ct*n,radius:F*n,offset:0,degrees:Ce(this.value),lastTick:-1/0};s.setPointerCapture(e.pointerId),this.toggleAttribute("dragging",!0),i?a.offset=this.bearing(e,a)-a.degrees:this.move(e)}release(){cancelAnimationFrame(this.frame),this.frame=0,this.drag=null,this.waiting=null,this.toggleAttribute("dragging",!1)}step(e){if(this.disabled||this.value===null)return;let i=this.value+e;if(i<w||i>x)return this.stopHold();q("light"),this.dispatchEvent(new CustomEvent("catmat-step",{detail:{by:e}}))}startHold(e,i){!i.isPrimary||i.button!==0||this.disabled||(this.stopHold(),this.repeated=!1,this.holdDelay=setTimeout(()=>{this.repeated=!0,this.step(e),this.holdRepeat=setInterval(()=>this.step(e),Xo)},Go))}paint(e=Ce(this.value??w)){let i=this.renderRoot,s=this.value!==null,o=s?w+Math.round(e/di):null;this.shownC=o;let n=o===null?"":String(H(o,this.unit)),a=s&&(this.drag!==null||this.stepping);this.toggleAttribute("setting",a);let l=a?n:this.measured===null?"–":String(H(this.measured,this.unit));i.querySelector(".digits").textContent=l,i.querySelector(".unit").hidden=l==="–",i.querySelector(".when").textContent=a?"Target":this.caption,i.querySelector(".aim strong").textContent=s?`${n}${this.unit}`:"–";let u=i.querySelector(".grip");u.setAttribute("aria-valuenow",n),u.setAttribute("aria-valuetext",s?`${n} ${this.unit}`:"unknown");for(let m of i.querySelectorAll(".rotor"))m.style.transform=`rotate(${e+Ft}deg)`;let c=this.on&&this.measured!==null&&s?Ce(this.measured):null,d=(m,g,b)=>{let ot=i.querySelectorAll(m);for(let z of ot)z.style.strokeDasharray=`${Math.max(0,b-g)} ${B*2}`,z.style.strokeDashoffset=String(-g),z.style.visibility=s&&b-g>.5?"visible":"hidden"};c===null?(d(".done",0,0),d(".ahead",0,0),d(".quiet",0,e)):(d(".quiet",0,0),d(".done",0,Math.min(c,e)),d(".ahead",Math.min(c,e),Math.max(c,e)))}willUpdate(e){this.drag&&(this.disabled||this.value===null||e.has("unit"))&&this.release(),this.disabled&&this.stopHold()}updated(){this.paint(this.drag?.degrees)}disconnectedCallback(){this.release(),this.stopHold(),super.disconnectedCallback()}render(){let e=this.unit;return p`<div class="dial">
      <div class="gauge" @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.cancel} @lostpointercapture=${this.lost}>
        <svg viewBox="0 0 ${st} ${V}" aria-hidden="true" focusable="false">
          <path class="track" d=${St}></path>
          <path class="arc quiet" d=${St} pathLength=${B}></path>
          <path class="arc ahead" d=${St} pathLength=${B}></path>
          <path class="arc ahead inner" d=${St} pathLength=${B}></path>
          <path class="arc done" d=${St} pathLength=${B}></path>
          ${this.value===null?h:M`<g class="rotor"><circle class="halo" cx=${ft+F} cy=${Ct} r="24"></circle><circle class="thumb" cx=${ft+F} cy=${Ct} r="13"></circle></g>`}
          <path class="hit" d=${St}></path>
        </svg>
        <div class="art">${this.art}</div>
        <div class="orbit rotor"><div class="grip" role="slider" tabindex=${this.disabled||this.value===null?-1:0} aria-label="Target temperature"
          aria-valuemin=${H(w,e)} aria-valuemax=${H(x,e)} aria-disabled=${String(this.disabled)}
          ?hidden=${this.value===null} @keydown=${this.key}></div></div>
        <div class="readout" ?data-old=${this.caption!=="Now"}>
          <div class="number"><span class="sr">Bed temperature </span><span class="digits"></span><span class="unit">${e}</span></div>
          <div class="when"></div>
        </div>
        <div class="aim" aria-hidden="true"><span>Target <strong></strong>${this.pending?p`<i class="sending"></i>`:h}</span></div>
        ${[-1,1].map(i=>this.stepButton(i))}
      </div>
      ${this.error?p`<p class="error" role="alert">${this.error}</p>`:h}
    </div>`}stepButton(e){let i=e<0,s=this.value===null||this.value===(i?w:x);return p`<button type="button" class=${i?"step minus":"step plus"} aria-label=${i?"Lower temperature":"Raise temperature"}
      ?disabled=${this.disabled||s} @click=${()=>{this.repeated||this.step(e),this.repeated=!1}}
      @pointerdown=${o=>this.startHold(e,o)} @pointerup=${this.stopHold} @pointercancel=${this.stopHold}
      @pointerleave=${this.stopHold} @blur=${this.stopHold} @contextmenu=${o=>o.preventDefault()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${i?Zo:Qo}></path></svg></button>`}static{this.styles=[hs,f`
      :host { display: block; min-width: 0; }
      .dial { margin-inline: auto; width: min(100%, var(--catmat-dial, 340px)); container-type: inline-size; }
      /* Not on the arc itself: Chrome ignores touch-action on an SVG path. Vertical swipes scroll, sideways ones are ours. */
      .gauge { position: relative; aspect-ratio: ${st} / ${V}; margin-bottom: max(0px, var(--lu-target) / 2 - ${(V-ui)/st*100}cqi); touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
      .gauge > svg { display: block; width: 100%; height: 100%; overflow: visible; }
      .track, .arc, .hit { fill: none; stroke-linecap: round; pointer-events: none; }
      .track { stroke: var(--lu-track-off); stroke-width: 13; }
      .arc { stroke-width: 13; }
      .quiet { stroke: var(--catmat-quiet); }
      .done { stroke: var(--catmat-heat); }
      /* The stretch still to go is the same colour drawn hollow. */
      .ahead { stroke: var(--catmat-heat); }
      .ahead.inner { stroke: color-mix(in srgb, var(--catmat-heat) 28%, var(--lu-canvas)); stroke-width: 8; }
      .hit { stroke: transparent; stroke-width: 48px; vector-effect: non-scaling-stroke; cursor: pointer; pointer-events: stroke; }
      .rotor { transform-origin: 50% ${Ct/V*100}%; pointer-events: none; }
      .thumb { fill: var(--lu-canvas); stroke: var(--catmat-heat); stroke-width: 5; }
      :host(:not([on])) .thumb { stroke: var(--catmat-quiet); }
      .halo { fill: var(--catmat-heat); opacity: 0; }
      :host([dragging]) .halo { opacity: 0.22; }
      /* The pad is 60% of the dial wide; its margins to the arc and to the number match the number's to the buttons. */
      .art { position: absolute; left: 20%; right: 20%; top: ${46/V*100}%; pointer-events: none; opacity: var(--catmat-art-dim, 1); }
      .art:has(img) { left: 25%; right: 25%; height: ${84/V*100}%; }
      .glow { position: absolute; inset: -6% -4%; border-radius: 50%; background: radial-gradient(closest-side, var(--catmat-heat-light), transparent); }
      .art img { position: relative; display: block; width: 100%; height: 100%; object-fit: contain; }
      .art img.cover { object-fit: cover; border-radius: var(--lu-radius-tile); }
      /* A point at the dial's centre: rotating a whole overlay box would widen the card's scroll area. */
      .orbit { position: absolute; left: ${ft/st*100}%; top: ${Ct/V*100}%; width: 0; height: 0; transform-origin: 0 0; }
      .grip { position: absolute; left: ${F/st*100}cqi; top: 0; width: 56px; height: 56px; translate: -50% -50%; border-radius: 50%; touch-action: none; cursor: grab; pointer-events: auto; }
      .grip:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: -6px; }
      :host([disabled]) :is(.hit, .grip) { pointer-events: none; }
      :host([dragging]) .gauge { cursor: grabbing; }
      .readout { position: absolute; left: 0; right: 0; top: ${125/V*100}%; text-align: center; pointer-events: none; }
      /* Only the digits are centred; the unit hangs to their right. */
      .number { position: relative; display: inline-block; font-size: 17cqi; font-weight: 600; line-height: 1.16; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
      .unit { position: absolute; left: 100%; top: 0.34em; margin-left: 0.14em; font-size: 0.4em; font-weight: 500; line-height: 1; letter-spacing: 0; }
      .unit[hidden] { display: none; }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
      .readout[data-old] .number { color: var(--lu-ink-2); }
      :host([setting]) .readout .number { color: var(--catmat-heat); }
      .when { font-size: var(--lu-type-label); line-height: 1.3; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; }
      .aim { position: absolute; left: 0; right: 0; top: ${ui/V*100}%; translate: 0 -50%; text-align: center; font-size: var(--lu-type-label); line-height: 1.3; color: var(--lu-ink-2); pointer-events: none; }
      .aim span { position: relative; white-space: nowrap; }
      .aim strong { margin-left: 0.2em; font-size: var(--lu-type-body); font-weight: 650; color: var(--lu-ink); font-variant-numeric: tabular-nums; }
      .sending { position: absolute; left: 50%; top: calc(100% + 3px); width: 12px; height: 12px; margin-left: -6px; box-sizing: border-box; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: appear 0s 400ms both; }
      .step { position: absolute; top: ${ui/V*100}%; translate: -50% -50%; display: grid; place-items: center; width: var(--lu-target); height: var(--lu-target); padding: 0; border: 1px solid var(--lu-edge-raised); border-radius: 50%; color: var(--lu-ink); background: var(--lu-glass-raised); box-shadow: var(--lu-highlight-rest); cursor: pointer; touch-action: manipulation; }
      .step svg { width: 24px; height: 24px; fill: currentColor; }
      /* Mirror images about the axis, under the arc's ends; never past the dial's own edge. */
      .minus { left: max(var(--lu-target) / 2, ${(ft+F*Math.cos(Ft*Math.PI/180))/st*100+1}%); }
      .plus { left: min(100% - var(--lu-target) / 2, ${(ft-F*Math.cos(Ft*Math.PI/180))/st*100-1}%); }
      .step:active:not(:disabled) { background: var(--lu-material-press-wash); scale: var(--lu-scale-pressed); }
      .step:disabled { opacity: var(--lu-material-disabled-opacity); cursor: not-allowed; }
      .step:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
      .error { margin: var(--lu-space-1) 0 0; text-align: center; font-size: var(--lu-type-label); line-height: 1.4; }
      @keyframes appear { from { visibility: hidden; } to { visibility: visible; } }
      @media (hover: hover) and (pointer: fine) { .step:hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); } }
      @media (prefers-reduced-motion: no-preference) {
        .sending { animation: appear 0s 400ms both, spin 0.9s linear infinite; }
        :host(:not([dragging])) .rotor { transition: transform 160ms var(--lu-ease); }
        :host(:not([dragging])) .arc { transition: stroke-dasharray 160ms var(--lu-ease), stroke-dashoffset 160ms var(--lu-ease); }
        .number, .halo { transition: color 120ms ease, opacity 140ms ease; }
      }
      @keyframes spin { to { rotate: 1turn; } }
      @media (forced-colors: active) { .step { border-color: ButtonText; } .done, .ahead, .quiet { stroke: Highlight; } }
    `]}};var Te=class extends N{static{this.luName="hours"}static{this.styles=[...N.styles,f`
      :host { container-type: inline-size; }
      .field { display: grid; grid-template-columns: var(--lu-target) minmax(0, 1fr) var(--lu-target); grid-template-rows: repeat(2, calc(var(--lu-target) / 2)); align-content: center; align-items: center; column-gap: var(--lu-space-2); row-gap: 0; min-height: 58px; height: 100%; box-sizing: border-box; padding: 4px; border: 1px solid var(--lu-edge); border-radius: var(--catmat-hours-radius, calc(var(--lu-target) / 2 + 5px)); background: var(--lu-tile); }
      .control { display: contents; }
      .step:first-child { grid-area: 1 / 1 / 3 / 2; }
      .step:last-child { grid-area: 1 / 3 / 3 / 4; }
      .label { grid-area: 1 / 2; align-self: end; margin-bottom: 2px; pointer-events: none; text-align: center; color: var(--lu-ink-2); line-height: 1.3; font-weight: 400; font-variant-numeric: tabular-nums; }
      /* The number's touch and focus box is the whole middle; its text sits in the lower half. */
      .value { grid-area: 1 / 2 / 3 / 3; align-self: stretch; justify-self: center; align-items: start; min-width: 64px; min-height: 0; padding: calc(var(--lu-target) / 2 - 2px) var(--lu-space-3) 0; border: 0; background: none; box-shadow: none; line-height: 1.3; }
      .error { grid-column: 1 / -1; }
      /* In a narrow cell the words get the whole width, over minus, the hours and plus. */
      @container (max-width: 229px) {
        .field { grid-template-rows: auto var(--lu-target); align-content: space-between; column-gap: var(--lu-space-1); row-gap: var(--lu-space-1); padding: var(--lu-space-3) var(--lu-space-1) var(--lu-space-2); }
        .label { grid-area: 1 / 1 / 2 / -1; align-self: start; margin: 0; }
        .step:first-child { grid-area: 2 / 1; }
        .step:last-child { grid-area: 2 / 3; }
        .value { grid-area: 2 / 2; justify-self: stretch; align-items: center; min-width: 0; padding: 0; }
      }
    `]}};var Jo=512,tn=80*1024,en=4096,rn=8,sn=(r,t)=>new Promise(e=>r.toBlob(e,"image/webp",t)),on=r=>new Promise((t,e)=>{let i=new FileReader;i.onload=()=>t(String(i.result)),i.onerror=()=>e(i.error),i.readAsDataURL(r)}),nn=r=>new Promise((t,e)=>{let i=URL.createObjectURL(r),s=new Image;s.onload=()=>{URL.revokeObjectURL(i),t(s)},s.onerror=()=>{URL.revokeObjectURL(i),e(new Error("That file is not a picture this browser can read."))},s.src=i});async function an(r){let t=await nn(r),e=t.naturalWidth,i=t.naturalHeight;if(!e||!i)throw new Error("That picture is empty.");let s=Math.min(1,en/Math.max(e,i)),o=Math.max(1,Math.round(e*s)),n=Math.max(1,Math.round(i*s)),a=document.createElement("canvas");a.width=o,a.height=n;let l=a.getContext("2d",{willReadFrequently:!0});if(!l)throw new Error("This browser cannot process pictures.");l.drawImage(t,0,0,o,n);let{data:u}=l.getImageData(0,0,o,n),c=o,d=n,m=-1,g=-1;for(let R=0;R<n;R++){let W=R*o*4;for(let E=0;E<o;E++)u[W+E*4+3]>rn&&(E<c&&(c=E),E>m&&(m=E),R<d&&(d=R),g=R)}if(m<0)throw new Error("That picture is fully transparent.");let b=m-c+1,ot=g-d+1,z=Math.min(1,Jo/Math.max(b,ot)),Q=Math.max(1,Math.round(b*z)),D=Math.max(1,Math.round(ot*z));for(let R=0;R<6;R++){let W=document.createElement("canvas");W.width=Q,W.height=D;let E=W.getContext("2d");if(!E)throw new Error("This browser cannot process pictures.");E.imageSmoothingQuality="high",E.drawImage(a,c,d,b,ot,0,0,Q,D);for(let zt of[.85,.7,.55,.4,.3]){let S=await sn(W,zt);if(!S||S.type!=="image/webp")throw new Error("This browser cannot save WebP pictures.");if(S.size<=tn)return on(S)}Q=Math.max(1,Math.round(Q*.8)),D=Math.max(1,Math.round(D*.8))}throw new Error("Could not make that picture small enough. Try a simpler one.")}var ln={entity:"Bed",name:"Name",too_cold:"If it gets too cold",optional:"Optional: an automation that warms the bed when it gets too cold, and the three numbers it reads.",automation:"Automation",below:"Too cold is below",temperature:"Warm to",hours:"For how many hours"},Ee=class extends _{constructor(){super();this._schema=[{name:"entity",required:!0,selector:{entity:{domain:"climate",integration:"catmat"}}},{name:"name",selector:{text:{}}},{name:"too_cold",type:"expandable",title:"If it gets too cold",schema:[{name:"optional",type:"constant"},{name:"automation",selector:{entity:{domain:"automation"}}},{name:"below",selector:{entity:{domain:"input_number"}}},{name:"temperature",selector:{entity:{domain:"input_number"}}},{name:"hours",selector:{entity:{domain:"input_number"}}}]}];this._label=e=>ln[e.name]??e.name;this._changed=e=>{e.stopPropagation();let i={...this._config,...e.detail.value};i.too_cold&&!Object.values(i.too_cold).some(Boolean)&&delete i.too_cold,this._emit(i)};this._pick=async e=>{let i=e.target,s=i.files?.[0];if(i.value="",!(!s||!this._config)){this._busy=!0,this._error="";try{let o=await an(s);this._emit({...this._config,image:o,image_fit:this._config.image_fit??"contain"})}catch(o){this._error=o instanceof Error?o.message:"That picture could not be used."}finally{this._busy=!1}}};this._remove=()=>{if(!this._config)return;let{image:e,image_fit:i,...s}=this._config;this._error="",this._emit(s)};this._fit=e=>()=>{this._config&&this._emit({...this._config,image_fit:e})};this._openPicker=()=>{this.renderRoot.querySelector("input[type=file]")?.click()};this._busy=!1,this._error=""}static{this.properties={hass:{attribute:!1},_config:{state:!0},_busy:{state:!0},_error:{state:!0}}}static{this.styles=f`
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
  `}setConfig(e){this._config=e}_emit(e){this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){if(!this._config)return h;let{image:e}=this._config,i=this._config.image_fit==="cover"?"cover":"contain";return p`
      <ha-form .hass=${this.hass} .data=${this._config} .schema=${this._schema} .computeLabel=${this._label} @value-changed=${this._changed}></ha-form>
      <section class="photo" aria-label="Own picture of the bed">
        <div class="head">Own picture</div>
        <div class="row">
          ${e?p`<div class="preview"><img src=${e} alt="Preview of your bed picture" style="object-fit:${i}" /></div>`:h}
          <div class="actions">
            <button type="button" class="primary" ?disabled=${this._busy} @click=${this._openPicker}>${this._busy?"Preparing…":e?"Change picture":"Choose picture"}</button>
            ${e?p`<button type="button" ?disabled=${this._busy} @click=${this._remove}>Remove</button>`:h}
          </div>
          <input type="file" accept="image/*" aria-label="Choose a picture of the bed" @change=${this._pick} />
        </div>
        ${e?p`<fieldset>
              <legend>Fit</legend>
              <label class="seg"><input type="radio" name="fit" .checked=${i==="contain"} @change=${this._fit("contain")} /><span>Fit whole picture</span></label>
              <label class="seg"><input type="radio" name="fit" .checked=${i==="cover"} @change=${this._fit("cover")} /><span>Fill frame</span></label>
            </fieldset>`:h}
        ${this._error?p`<p class="error" role="alert">${this._error}</p>`:h}
        <p class="hint">Stays on this dashboard only. Transparent edges are trimmed and the picture is shrunk to fit.</p>
      </section>
    `}};Me("catmat",[X,U,Y,it,Z,N,et,Te]);for(let[r,t]of[["catmat-dial",Ae],["catmat-day",Se],["catmat-card-editor",Ee],["catmat-card",ke]])customElements.get(r)||customElements.define(r,t);var ys=window;ys.customCards?.some(r=>r.type==="catmat-card")||(ys.customCards??=[]).push({type:"catmat-card",name:"CatMat heated bed",description:"Warm the cat's bed, see how warm it is and set its schedule.",preview:!0});
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
lit-html/directive.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/static.js:
lit-html/directive-helpers.js:
lit-html/directives/live.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/keyed.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/if-defined.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
