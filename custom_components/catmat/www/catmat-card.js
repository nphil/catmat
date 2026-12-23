var gt="0.2.0";var Qr=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;function zt(r,t){return`${r}-lu-${t}`}function ri(r){if(typeof r!="string"||!Qr.test(r))throw new Error(`lucent-ha: prefix "${String(r)}" must be lowercase letters, digits and dashes, starting with a letter (for example "kestrel").`);if(r==="ha"||r.startsWith("ha-"))throw new Error(`lucent-ha: prefix "${r}" would put tags in Home Assistant's own ha-* namespace. Use your app's name.`);if(r==="lu")throw new Error(`lucent-ha: prefix "lu" is confusing next to the bare lu-* tags that iLedClock owns. Use your app's name.`)}function si(r,t){let e=`-lu-${t}`;return r.endsWith(e)?r.slice(0,-e.length):""}function Jr(r){let t=[],e=new Set,i=s=>{if(!e.has(s)){e.add(s);for(let o of s.luDeps)i(o);t.push(s)}};for(let s of r)i(s);return t}function $e(r,t){ri(r);let e={};for(let i of Jr(t)){let s=i.luName;if(!s)throw new Error("lucent-ha: an element class has no luName.");let o=zt(r,s);e[s]=o;let a=customElements.get(o);if(a){let l=a.luVersion;l!==void 0&&l!==gt&&console.warn(`lucent-ha: <${o}> is already defined by lucent-ha ${l}; this bundle has ${gt}. Two versions of one prefix share elements: give each app its own prefix.`);continue}let n=class extends i{};n.luRegisteredPrefix=r,customElements.define(o,n)}return{prefix:r,version:gt,tags:e,tag(i){let s=e[i];if(!s)throw new Error(`lucent-ha: no "${i}" element was registered for prefix "${r}".`);return s}}}var Wt=globalThis,jt=Wt.ShadowRoot&&(Wt.ShadyCSS===void 0||Wt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ke=Symbol(),oi=new WeakMap,Tt=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==ke)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(jt&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=oi.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&oi.set(e,t))}return t}toString(){return this.cssText}},rt=r=>new Tt(typeof r=="string"?r:r+"",void 0,ke),m=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((i,s,o)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[o+1],r[0]);return new Tt(e,r,ke)},ai=(r,t)=>{if(jt)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=Wt.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,r.appendChild(i)}},Se=jt?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return rt(e)})(r):r;var{is:ts,defineProperty:es,getOwnPropertyDescriptor:is,getOwnPropertyNames:rs,getOwnPropertySymbols:ss,getPrototypeOf:os}=Object,Kt=globalThis,ni=Kt.trustedTypes,as=ni?ni.emptyScript:"",ns=Kt.reactiveElementPolyfillSupport,Ct=(r,t)=>r,Te={toAttribute(r,t){switch(t){case Boolean:r=r?as:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},ci=(r,t)=>!ts(r,t),li={attribute:!0,type:String,converter:Te,reflect:!1,useDefault:!1,hasChanged:ci};Symbol.metadata??=Symbol("metadata"),Kt.litPropertyMetadata??=new WeakMap;var B=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=li){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&es(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:o}=is(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let n=s?.call(this);o?.call(this,a),this.requestUpdate(t,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??li}static _$Ei(){if(this.hasOwnProperty(Ct("elementProperties")))return;let t=os(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ct("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ct("properties"))){let e=this.properties,i=[...rs(e),...ss(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(Se(s))}else t!==void 0&&e.push(Se(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ai(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:Te).toAttribute(e,i.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=i.getPropertyOptions(s),a=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:Te;this._$Em=s;let n=a.fromAttribute(e,o.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(t,e,i,s=!1,o){if(t!==void 0){let a=this.constructor;if(s===!1&&(o=this[t]),i??=a.getPropertyOptions(t),!((i.hasChanged??ci)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:o},a){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),o!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,o]of i){let{wrapped:a}=o,n=this[s];a!==!0||this._$AL.has(s)||n===void 0||this.C(s,void 0,o,n)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};B.elementStyles=[],B.shadowRootOptions={mode:"open"},B[Ct("elementProperties")]=new Map,B[Ct("finalized")]=new Map,ns?.({ReactiveElement:B}),(Kt.reactiveElementVersions??=[]).push("2.1.2");var Ae=globalThis,ui=r=>r,Xt=Ae.trustedTypes,hi=Xt?Xt.createPolicy("lit-html",{createHTML:r=>r}):void 0,Ee="$lit$",F=`lit$${Math.random().toFixed(9).slice(2)}$`,Me="?"+F,ls=`<${Me}>`,at=document,Et=()=>at.createComment(""),Mt=r=>r===null||typeof r!="object"&&typeof r!="function",Le=Array.isArray,bi=r=>Le(r)||typeof r?.[Symbol.iterator]=="function",Ce=`[ 	
\f\r]`,At=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,di=/-->/g,pi=/>/g,st=RegExp(`>|${Ce}(?:([^\\s"'>=/]+)(${Ce}*=${Ce}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),mi=/'/g,fi=/"/g,vi=/^(?:script|style|textarea|title)$/i,Pe=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),h=Pe(1),M=Pe(2),yi=Pe(3),P=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),gi=new WeakMap,ot=at.createTreeWalker(at,129);function _i(r,t){if(!Le(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return hi!==void 0?hi.createHTML(t):t}var wi=(r,t)=>{let e=r.length-1,i=[],s,o=t===2?"<svg>":t===3?"<math>":"",a=At;for(let n=0;n<e;n++){let l=r[n],u,p,d=-1,f=0;for(;f<l.length&&(a.lastIndex=f,p=a.exec(l),p!==null);)f=a.lastIndex,a===At?p[1]==="!--"?a=di:p[1]!==void 0?a=pi:p[2]!==void 0?(vi.test(p[2])&&(s=RegExp("</"+p[2],"g")),a=st):p[3]!==void 0&&(a=st):a===st?p[0]===">"?(a=s??At,d=-1):p[1]===void 0?d=-2:(d=a.lastIndex-p[2].length,u=p[1],a=p[3]===void 0?st:p[3]==='"'?fi:mi):a===fi||a===mi?a=st:a===di||a===pi?a=At:(a=st,s=void 0);let $=a===st&&r[n+1].startsWith("/>")?" ":"";o+=a===At?l+ls:d>=0?(i.push(u),l.slice(0,d)+Ee+l.slice(d)+F+$):l+F+(d===-2?n:$)}return[_i(r,o+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},Lt=class r{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let o=0,a=0,n=t.length-1,l=this.parts,[u,p]=wi(t,e);if(this.el=r.createElement(u,i),ot.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=ot.nextNode())!==null&&l.length<n;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(Ee)){let f=p[a++],$=s.getAttribute(d).split(F),_=/([.?@])?(.*)/.exec(f);l.push({type:1,index:o,name:_[2],strings:$,ctor:_[1]==="."?Gt:_[1]==="?"?Zt:_[1]==="@"?Qt:lt}),s.removeAttribute(d)}else d.startsWith(F)&&(l.push({type:6,index:o}),s.removeAttribute(d));if(vi.test(s.tagName)){let d=s.textContent.split(F),f=d.length-1;if(f>0){s.textContent=Xt?Xt.emptyScript:"";for(let $=0;$<f;$++)s.append(d[$],Et()),ot.nextNode(),l.push({type:2,index:++o});s.append(d[f],Et())}}}else if(s.nodeType===8)if(s.data===Me)l.push({type:2,index:o});else{let d=-1;for(;(d=s.data.indexOf(F,d+1))!==-1;)l.push({type:7,index:o}),d+=F.length-1}o++}}static createElement(t,e){let i=at.createElement("template");return i.innerHTML=t,i}};function nt(r,t,e=r,i){if(t===P)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,o=Mt(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(r),s._$AT(r,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=nt(r,s._$AS(r,t.values),s,i)),t}var Yt=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??at).importNode(e,!0);ot.currentNode=s;let o=ot.nextNode(),a=0,n=0,l=i[0];for(;l!==void 0;){if(a===l.index){let u;l.type===2?u=new bt(o,o.nextSibling,this,t):l.type===1?u=new l.ctor(o,l.name,l.strings,this,t):l.type===6&&(u=new Jt(o,this,t)),this._$AV.push(u),l=i[++n]}a!==l?.index&&(o=ot.nextNode(),a++)}return ot.currentNode=at,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},bt=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=nt(this,t,e),Mt(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==P&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):bi(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&Mt(this._$AH)?this._$AA.nextSibling.data=t:this.T(at.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=Lt.createElement(_i(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let o=new Yt(s,this),a=o.u(this.options);o.p(e),this.T(a),this._$AH=o}}_$AC(t){let e=gi.get(t.strings);return e===void 0&&gi.set(t.strings,e=new Lt(t)),e}k(t){Le(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let o of t)s===e.length?e.push(i=new r(this.O(Et()),this.O(Et()),this,this.options)):i=e[s],i._$AI(o),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=ui(t).nextSibling;ui(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},lt=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,o){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=c}_$AI(t,e=this,i,s){let o=this.strings,a=!1;if(o===void 0)t=nt(this,t,e,0),a=!Mt(t)||t!==this._$AH&&t!==P,a&&(this._$AH=t);else{let n=t,l,u;for(t=o[0],l=0;l<o.length-1;l++)u=nt(this,n[i+l],e,l),u===P&&(u=this._$AH[l]),a||=!Mt(u)||u!==this._$AH[l],u===c?t=c:t!==c&&(t+=(u??"")+o[l+1]),this._$AH[l]=u}a&&!s&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Gt=class extends lt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}},Zt=class extends lt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}},Qt=class extends lt{constructor(t,e,i,s,o){super(t,e,i,s,o),this.type=5}_$AI(t,e=this){if((t=nt(this,t,e,0)??c)===P)return;let i=this._$AH,s=t===c&&i!==c||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==c&&(i===c||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Jt=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){nt(this,t)}},xi={M:Ee,P:F,A:Me,C:1,L:wi,R:Yt,D:bi,V:nt,I:bt,H:lt,N:Zt,U:Qt,B:Gt,F:Jt},cs=Ae.litHtmlPolyfillSupport;cs?.(Lt,bt),(Ae.litHtmlVersions??=[]).push("3.3.3");var $i=(r,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let o=e?.renderBefore??null;i._$litPart$=s=new bt(t.insertBefore(Et(),o),o,void 0,e??{})}return s._$AI(r),s};var He=globalThis,w=class extends B{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=$i(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return P}};w._$litElement$=!0,w.finalized=!0,He.litElementHydrateSupport?.({LitElement:w});var us=He.litElementPolyfillSupport;us?.({LitElement:w});(He.litElementVersions??=[]).push("4.2.2");var hs=m`
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring) !important; }
  @media (forced-colors: active) {
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible, [tabindex]:focus-visible, [role="radio"]:focus-visible, [role="tab"]:focus-visible, [role="option"]:focus-visible { outline: 2px solid CanvasText; }
  }
`,S=m`
  *, *::before, *::after { box-sizing: border-box; }
  button, input, select, textarea { font: inherit; }
  button { color: inherit; }
  a { color: var(--lu-accent); }
  ${hs}
  button, a, input, select, textarea, summary, [tabindex] { scroll-margin-top: calc(var(--lu-top-chrome, 0px) + var(--lu-focus-scroll-clearance, 12px)); scroll-margin-bottom: calc(var(--lu-bottom-bar, 0px) + var(--lu-focus-scroll-clearance, 12px)); }
  .muted { color: var(--lu-ink-2); }
  .caption { color: var(--lu-ink-3); font-size: var(--lu-type-caption); }
  .icon { display: inline-block; flex: none; width: var(--lu-icon, 24px); height: var(--lu-icon, 24px); --mdc-icon-size: var(--lu-icon, 24px); fill: currentColor; }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`,Y=m`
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
`,ea=m`
  .sheet { background: var(--lu-card); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-card); box-shadow: var(--lu-highlight-rest), var(--lu-shadow-rest); }
  .tile { background: var(--lu-tile); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); }
  .raised { background: var(--lu-glass-raised); border-color: var(--lu-edge-raised); box-shadow: var(--lu-highlight-raised), var(--lu-shadow-raised); }
  .status-dot { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--lu-ink-3); }
  .status-dot.ok { background: var(--lu-positive); }
  .status-dot.warn { background: var(--lu-warning); }
  .status-dot.danger { background: var(--lu-danger); }
`;var Si=Symbol.for(""),ds=r=>{if(r?.r===Si)return r?._$litStatic$},Ti=r=>({_$litStatic$:r,r:Si});var ki=new Map,Re=r=>(t,...e)=>{let i=e.length,s,o,a=[],n=[],l,u=0,p=!1;for(;u<i;){for(l=t[u];u<i&&(o=e[u],(s=ds(o))!==void 0);)l+=s+t[++u],p=!0;u!==i&&n.push(o),a.push(l),u++}if(u===i&&a.push(t[i]),p){let d=a.join("$$lit$$");(t=ki.get(d))===void 0&&(a.raw=a,ki.set(d,t=a)),e=n}return r(t,...e)},G=Re(h),sa=Re(M),oa=Re(yi);function te(r,t,e,i={}){return r.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,...i,detail:e}))}var v=class extends w{get luPrefix(){let t=this.constructor;return t.luRegisteredPrefix||si(this.localName,t.luName)}luTag(t){return Ti(zt(this.luPrefix,t))}emit(t,e,i){return te(this,t,e,i)}};v.luName="";v.luDeps=[];v.luRegisteredPrefix="";v.luVersion=gt;function ps(r){return/^[Mm][\s\d.,-]/.test(r)}function g(r,t="icon"){return r?ps(r)?h`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${r}></path></svg>`:h`<ha-icon class=${t} .icon=${r} aria-hidden="true"></ha-icon>`:c}var ms=m`
  .pill.secondary:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-glass-raised); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) { color: var(--lu-ink); background-color: var(--lu-reading); border-color: color-mix(in srgb, var(--lu-danger) 55%, var(--lu-edge)); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px color-mix(in srgb, var(--lu-danger) 18%, var(--lu-glass-raised)); }
  .pill.danger:not(:disabled, [aria-disabled="true"]) .icon { color: color-mix(in srgb, var(--lu-danger) 70%, var(--lu-ink)); }
  @media (hover: hover) and (pointer: fine) {
    .pill.secondary:hover:not(:disabled, [aria-disabled="true"]) { background-color: var(--lu-reading); box-shadow: var(--lu-highlight-rest), inset 0 0 0 999px var(--lu-material-hover-wash), inset 0 0 0 999px var(--lu-glass-raised); }
  }
`,O=class extends v{constructor(){super(),this.internals=this.attachInternals(),this.kind="secondary",this.icon="",this.iconOnly=!1,this.label="",this.loading=!1,this.disabled=!1,this.fill=!1,this.href="",this.target="",this.type="button"}get blocked(){return this.disabled||this.loading}click(){this.blocked||this.renderRoot.querySelector(".button")?.click()}onClick(t){if(this.blocked){t.preventDefault(),t.stopImmediatePropagation();return}if(this.href)return;let e=this.internals.form;this.type==="submit"?e?.requestSubmit():this.type==="reset"&&e?.reset()}render(){let t=h`
      ${this.loading?h`<span class="spinner" aria-hidden="true"></span>`:g(this.icon)}
      ${this.iconOnly?c:h`<span class=${this.loading&&!this.icon?"label masked":"label"}><slot>${this.label}</slot></span>`}
    `,i=`button ${this.iconOnly?"icon-button":this.kind==="quiet"?"text-button":"pill"} ${this.kind}${this.loading?" loading":""}${this.icon||this.iconOnly?" has-icon":""}`,s=this.iconOnly?this.label||c:c;if(this.href){let o=this.target==="_blank";return h`<a class=${i} href=${this.disabled?c:this.href} target=${this.target||c} rel=${o?"noopener noreferrer":c}
        role=${this.disabled?"link":c} aria-disabled=${this.disabled?"true":c} aria-busy=${this.loading?"true":c} aria-label=${s} @click=${this.onClick}>${t}</a>`}return h`<button class=${i} type="button" ?disabled=${this.disabled} aria-busy=${this.loading?"true":c} aria-label=${s} @click=${this.onClick}>${t}</button>`}};O.luName="button";O.formAssociated=!0;O.shadowRootOptions={...w.shadowRootOptions,delegatesFocus:!0};O.properties={kind:{type:String,reflect:!0},icon:{type:String},iconOnly:{type:Boolean,attribute:"icon-only",reflect:!0},label:{type:String},loading:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},fill:{type:Boolean,reflect:!0},href:{type:String},target:{type:String},type:{type:String}};O.styles=[S,Y,ms,m`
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
    `];var Ci="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",Ai="M19,13H5V11H19V13Z",Ei="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";var ee="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var Mi="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";function Li(r,t,e){if(e<=0)return null;switch(r){case"ArrowRight":case"ArrowDown":return(t+1+e)%e;case"ArrowLeft":case"ArrowUp":return(t-1+e)%e;case"Home":return 0;case"End":return e-1;default:return null}}function Pi(r){if(!Number.isFinite(r))return 0;let t=String(Math.abs(r)),e=/e-(\d+)$/.exec(t);return e?Math.min(10,Number(e[1])+(t.split("e")[0].split(".")[1]?.length??0)):Math.min(10,t.split(".")[1]?.length??0)}function Ie(r){let{min:t,step:e}=Ht(r);return Math.max(Pi(e),Pi(t))}function fs(r,t){return Number(r.toFixed(Math.min(10,Math.max(0,t))))}function Ht(r){let t=Number.isFinite(r.min)?r.min:0,e=Number.isFinite(r.max)?Math.max(r.max,t):t,i=Number.isFinite(r.step)&&r.step>0?r.step:1;return{min:t,max:e,step:i}}function Oe(r){return Math.floor((r.max-r.min)/r.step+1e-9)}function Pt(r,t){let e=Math.min(Oe(t),Math.max(0,r));return fs(t.min+e*t.step,Ie(t))}function Ne(r,t){let e=Ht(t);return Number.isFinite(r)?Pt(Math.round((r-e.min)/e.step),e):e.min}function De(r,t,e){let i=Ht(e);if(!Number.isFinite(r)||t===0)return Ne(r,i);let s=(r-i.min)/i.step,o=Math.round(s);return Math.abs(s-o)<1e-9?Pt(o+t,i):Pt(t>0?Math.ceil(s)+t-1:Math.floor(s)+t+1,i)}function Hi(r,t,e){let i=Ht(e);return t>0?r>=Pt(Oe(i),i):r<=i.min}function Ri(r,t,e){return new Intl.NumberFormat(e,{minimumFractionDigits:t,maximumFractionDigits:t}).format(r)}function Ii(r,t){return t===""?r:/^[%°]/.test(t)?`${r}${t}`:`${r} ${t}`}function Oi(r){return r<=0?400:100}function Ni(r){switch(r){case"ArrowUp":case"ArrowRight":return 1;case"ArrowDown":case"ArrowLeft":return-1;case"PageUp":return 10;case"PageDown":return-10;case"Home":return"min";case"End":return"max";default:return null}}function Di(r,t,e){let i=Ht(e);return t==="min"?i.min:t==="max"?Pt(Oe(i),i):De(r,t,i)}var Z=class extends v{constructor(){super(),this.holdRepeats=0,this.stopHold=()=>{clearTimeout(this.holdTimer),this.holdTimer=void 0,document.removeEventListener("visibilitychange",this.stopHold)},this.value=0,this.min=0,this.max=100,this.step=1,this.label="",this.unit="",this.error="",this.disabled=!1,this.decreaseLabel="Decrease",this.increaseLabel="Increase"}get range(){return{min:this.min,max:this.max,step:this.step}}disconnectedCallback(){super.disconnectedCallback(),this.stopHold()}willUpdate(t){(t.has("value")||t.has("min")||t.has("max")||t.has("step"))&&(this.value=Ne(this.value,this.range))}nudge(t){return this.setValue(De(this.value,t,this.range))}setValue(t){return this.disabled||t===this.value?!1:(this.value=t,this.emit("lu-change",{value:t}),!0)}startHold(t,e){if(this.disabled||e.pointerType==="mouse"&&e.button!==0||(e.currentTarget.setPointerCapture(e.pointerId),document.addEventListener("visibilitychange",this.stopHold),this.holdRepeats=0,!this.nudge(t)))return;let i=()=>{this.holdTimer=setTimeout(()=>{if(!this.nudge(t))return this.stopHold();this.holdRepeats+=1,i()},Oi(this.holdRepeats))};i()}onButtonClick(t,e){e.detail===0&&this.nudge(t)}onKeydown(t){let e=Ni(t.key);this.disabled||e===null||t.altKey||t.ctrlKey||t.metaKey||(t.preventDefault(),this.setValue(Di(this.value,e,this.range)))}stepButton(t){let e=t<0,i=this.disabled||Hi(this.value,t,this.range);return h`<button class="icon-button step" type="button" tabindex="-1" aria-label=${`${e?this.decreaseLabel:this.increaseLabel} ${this.label}`.trim()} ?disabled=${i}
      @pointerdown=${s=>this.startHold(t,s)} @pointerup=${this.stopHold} @pointercancel=${this.stopHold} @lostpointercapture=${this.stopHold} @blur=${this.stopHold}
      @click=${s=>this.onButtonClick(t,s)} @contextmenu=${s=>s.preventDefault()}>${g(e?Ai:Ei)}</button>`}render(){let t=Ri(this.value,Ie(this.range)),e=Ii(t,this.unit);return h`<div class="field">
      <span class="label" id="label">${this.label}</span>
      <div class="control">
        ${this.stepButton(-1)}
        <div class="value" role="spinbutton" tabindex=${this.disabled?c:0} aria-labelledby="label" aria-valuenow=${this.value} aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuetext=${e}
          aria-disabled=${this.disabled?"true":c} aria-invalid=${this.error?"true":c} aria-describedby=${this.error?"error":c} @keydown=${this.onKeydown}>
          <span class="number">${t}</span>${this.unit?h`<span class="unit">${this.unit}</span>`:c}
        </div>
        ${this.stepButton(1)}
      </div>
      ${this.error?h`<p class="error" id="error">${g(ee)}<span>${this.error}</span></p>`:c}
    </div>`}};Z.luName="stepper";Z.properties={value:{type:Number},min:{type:Number},max:{type:Number},step:{type:Number},label:{type:String},unit:{type:String},error:{type:String},disabled:{type:Boolean,reflect:!0},decreaseLabel:{type:String,attribute:"decrease-label"},increaseLabel:{type:String,attribute:"increase-label"}};Z.styles=[S,Y,m`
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
    `];var ie={now:()=>Date.now(),setTimeout:(r,t)=>globalThis.setTimeout(r,t),clearTimeout:r=>globalThis.clearTimeout(r)};function z(r){typeof window>"u"||window.dispatchEvent(new CustomEvent("haptic",{detail:r}))}var W=class extends v{constructor(){super(),this.checked=!1,this.disabled=!1,this.busy=!1,this.label=""}click(){this.renderRoot.querySelector("button")?.click()}toggle(t){if(this.disabled||this.busy){t.stopImmediatePropagation();return}this.checked=!this.checked,this.emit("lu-change",{value:this.checked})}render(){return h`<button type="button" role="switch" aria-checked=${this.checked?"true":"false"} aria-label=${this.label||c}
      aria-busy=${this.busy?"true":c} ?disabled=${this.disabled} @click=${this.toggle}><span class="thumb">${g(Ci)}</span></button>`}};W.luName="switch";W.shadowRootOptions={...w.shadowRootOptions,delegatesFocus:!0};W.properties={checked:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0},label:{type:String}};W.styles=[S,m`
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
    `];var Q=class extends v{constructor(){super(),this.options=[],this.value="",this.label="",this.disabled=!1,this.busy=!1,this.as="radio"}choose(t){this.disabled||this.busy||t===this.value||(this.value=t,this.emit("lu-change",{value:t}))}onKeydown(t){let e=this.options.findIndex(o=>o.value===this.value),i=Li(t.key,Math.max(0,e),this.options.length);if(i===null||(t.preventDefault(),this.disabled||this.busy))return;this.renderRoot.querySelectorAll("button")[i]?.focus();let s=this.options[i];s&&this.choose(s.value)}render(){let t=this.as==="tab",e=this.options.some(i=>i.value===this.value);return h`<div class="tray" role=${t?"tablist":"radiogroup"} aria-label=${this.label||c} aria-busy=${this.busy?"true":c}>
      ${this.options.map((i,s)=>{let o=i.value===this.value;return h`<button type="button" role=${t?"tab":"radio"} aria-checked=${t?c:String(o)} aria-selected=${t?String(o):c}
          tabindex=${o||!e&&s===0?0:-1} ?disabled=${this.disabled} @click=${()=>this.choose(i.value)} @keydown=${this.onKeydown}>${g(i.icon)}<span>${i.label}</span></button>`})}
    </div>`}};Q.luName="choice";Q.properties={options:{attribute:!1},value:{type:String},label:{type:String},disabled:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0},as:{type:String}};Q.styles=[S,m`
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
    `];var J=class extends v{constructor(){super(),this.heading="",this.detail="",this.error="",this.waiting="",this.busy=!1,this.stack=!1}render(){return h`<div class="row">
        <div class="main"><span class="heading">${this.heading}</span>${this.detail?h`<span class="detail">${this.detail}</span>`:c}</div>
        <div class="control">${this.busy?h`<span class="spinner" role="img" aria-label="Saving"></span>`:c}<slot></slot></div>
      </div>
      ${this.waiting?h`<div class="note" role="status">${g(Mi)}<span>${this.waiting}</span></div>`:c}
      ${this.error?h`<div class="note bad" role="alert">${g(ee)}<span>${this.error}</span></div>`:c}`}};J.luName="setting";J.properties={heading:{type:String},detail:{type:String},error:{type:String},waiting:{type:String},busy:{type:Boolean},stack:{type:Boolean,reflect:!0}};J.styles=[S,m`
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
    `];var C={compact:680,wide:900,short:500,phone:600,smartMinHeight:440,hysteresis:20};var re={press:90,label:120,focus:150,card:180,layer:220,exit:180,scroll:300,reduce:120,reorder:600,hold:1500},T={handleDismiss:24,anywhereDismiss:72,slop:10,dismissMs:160,resetMs:180,clickGuardMs:400};var ct={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},se=r=>(...t)=>({_$litDirective$:r,values:t}),vt=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var Ui=new Map,Rt=new WeakMap;function gs(r){let t=Ui.get(r);return t||(t=new IntersectionObserver(e=>{for(let i of e)for(let s of Rt.get(i.target)??[])s(i.isIntersecting)},{rootMargin:r}),Ui.set(r,t)),t}function Ue(r,t,e="0px"){if(typeof IntersectionObserver>"u")return t(!0),()=>{};let i=Rt.get(r);i||Rt.set(r,i=new Set),i.add(t);let s=gs(e);return s.observe(r),()=>{let o=Rt.get(r);o?.delete(t),(!o||o.size===0)&&(Rt.delete(r),s.unobserve(r))}}var bs='button, a[href], [role="radio"], [role="option"], [role="tab"], summary, [data-press]';function Vi(r){let t=null,e=0,i=["pointerup","pointercancel","dragstart","contextmenu"],s=n=>{let l=n?window.addEventListener.bind(window):window.removeEventListener.bind(window);for(let u of i)l(u,o,!0);l("scroll",o,{capture:!0,passive:!0})};function o(){window.clearTimeout(e);let n=t;t=null,s(!1),n&&window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>n.removeAttribute("data-pressed")))}let a=n=>{let l=n;if(!(l.pointerType==="mouse"&&l.button!==0)){for(let u of l.composedPath())if(!(!(u instanceof HTMLElement)||!u.matches(bs))){if(u.disabled||u.getAttribute("aria-disabled")==="true")return;o(),t=u,u.setAttribute("data-pressed",""),e=window.setTimeout(o,1500),s(!0);return}}};return r.addEventListener("pointerdown",a,{capture:!0,passive:!0}),()=>{r.removeEventListener("pointerdown",a,!0),o()}}function It(r){return typeof r=="object"&&r!==null&&!Array.isArray(r)}function qi(r){queueMicrotask(()=>{throw r})}function ut(){let r=document.activeElement;for(;r instanceof HTMLElement&&r.shadowRoot?.activeElement;)r=r.shadowRoot.activeElement;return r instanceof HTMLElement?r:null}function Bi(){return typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches}function Ve(){return typeof matchMedia=="function"&&matchMedia("(hover: none) and (pointer: coarse)").matches}function Ot(r){return r instanceof HTMLTextAreaElement?!0:r instanceof HTMLInputElement?["text","search","email","url","tel","password","number",""].includes(r.type):r instanceof HTMLElement&&r.isContentEditable}function Fi(r){let t=e=>r(e);return window.addEventListener("popstate",t),()=>window.removeEventListener("popstate",t)}function zi(r){return window.addEventListener("location-changed",r),()=>window.removeEventListener("location-changed",r)}function Wi(r){return It(r)&&It(r.lu)?r.lu:{}}function yt(r){let t=Wi(r).layer;if(!It(t))return 0;let e=t.seq;return typeof e=="number"&&Number.isFinite(e)&&e>0?e:0}function ji(r,t){let e=It(r)?r:{},i={...Wi(e)};for(let[s,o]of Object.entries(t))o===void 0?delete i[s]:i[s]=o;return{...e,lu:i}}var vs=1e3,qe=1,Ki=Symbol.for("lucent-ha:layers"),Be=class{constructor(t){this.apiVersion=qe,this._stack=[],this._queue=[],this._waiting=!1,this._timer=null,this._pumping=!1,this._settled=[],this._callbacks=[],this._draining=!1,this._env=t,this._nextSeq=Math.max(1,Math.floor(t.clock.now())),this._stopListening=t.addPopstate(i=>this._onPopstate(i.state)),this._stopLocation=t.addLocationChanged(()=>this._onLocationChanged());let e=yt(t.history.state);e>0&&(this._queue.push({kind:"pop",count:1,top:e}),this._pump())}pushLayer(t,e){let i={id:t,onClose:e,seq:0,open:!0,pushed:!1};return this._stack.push(i),this._queue.push({kind:"push",layer:i}),this._pump(),{id:t,get open(){return i.open},close:(s="api")=>this._close(i,s)}}closeTopLayer(t="api"){let e=this._stack[this._stack.length-1];return e===void 0?!1:(this._close(e,t),!0)}layerDepth(){return this._stack.length}releaseLayers(t){let e=this._stack.splice(0),i=0;for(let s of e)s.open=!1,s.pushed&&i++;return this._notifyClosed(e.reverse(),t),this._pump(),i}whenSettled(){return!this._waiting&&this._queue.length===0?null:new Promise(t=>{this._settled.push(t)})}dispose(){this._stopListening(),this._stopLocation(),this._endWait(),this._stack=[],this._queue=[],this._resolveSettled()}_close(t,e){let i=this._stack.indexOf(t);if(i<0)return;let s=this._stack.splice(i),o=0,a=0;for(let n of s)n.open=!1,n.pushed&&(o++,a=Math.max(a,n.seq));if(o>0){let n=this._queue[this._queue.length-1];n?.kind==="pop"?n.count+=o:this._queue.push({kind:"pop",count:o,top:a})}this._notifyClosed(s.reverse(),e),this._pump()}_onPopstate(t){this._endWait();let e=yt(t),i=this._stack.filter(o=>o.pushed&&o.seq>e);if(i.length>0){this._stack=this._stack.filter(o=>!i.includes(o));for(let o of i)o.open=!1}e>0&&!this._stack.some(o=>o.pushed&&o.seq===e)&&!this._queue.some(o=>o.kind==="pop")&&this._queue.unshift({kind:"pop",count:1,top:e}),this._notifyClosed(i.reverse(),"back"),this._pump()}_onLocationChanged(){let t;for(let e of this._stack)e.pushed&&(t=e);t===void 0||yt(this._env.history.state)===t.seq||this.releaseLayers("navigate")}_pump(){if(!this._pumping){this._pumping=!0;try{for(;!this._waiting&&this._queue.length>0;){let t=this._queue.shift();t?.kind==="push"?this._writeEntry(t.layer):t?.kind==="pop"&&this._startPop(t.count,t.top)}}finally{this._pumping=!1}!this._waiting&&this._queue.length===0&&this._resolveSettled()}}_writeEntry(t){if(!t.open)return;let{history:e}=this._env,i=Math.max(this._nextSeq,yt(e.state)+1);try{e.pushState(ji(e.state,{layer:{id:t.id,seq:i}}),"")}catch(s){this._env.onError(s);return}t.seq=i,t.pushed=!0,this._nextSeq=i+1}_startPop(t,e){yt(this._env.history.state)===e&&(this._waiting=!0,this._timer=this._env.clock.setTimeout(()=>{this._timer=null,this._waiting=!1,this._pump()},vs),this._env.history.go(-t))}_endWait(){this._timer!==null&&this._env.clock.clearTimeout(this._timer),this._timer=null,this._waiting=!1}_resolveSettled(){for(let t of this._settled.splice(0))t()}_notifyClosed(t,e){for(let i of t)this._callbacks.push({layer:i,reason:e});if(!this._draining){this._draining=!0;try{for(let i=this._callbacks.shift();i!==void 0;i=this._callbacks.shift())try{i.layer.onClose(i.reason)}catch(s){this._env.onError(s)}}finally{this._draining=!1}}}};function ys(r={}){return new Be({history:r.history??window.history,addPopstate:r.addPopstate??Fi,addLocationChanged:r.addLocationChanged??zi,clock:r.clock??ie,onError:r.onError??qi})}function _s(){let r=globalThis,t=r[Ki];if(t===void 0){let e=ys();return r[Ki]=e,e}if(t.apiVersion!==qe)throw new Error(`lucent-ha: the page already has a layer manager with apiVersion ${String(t.apiVersion)}, this copy needs ${qe}`);return t}function Xi(r,t){return _s().pushLayer(r,t)}var{I:xn}=xi;var Yi=r=>r.strings===void 0;var ws={},oe=(r,t=ws)=>r._$AH=t;var Gi=se(class extends vt{constructor(){super(...arguments),this.key=c}render(r,t){return this.key=r,t}update(r,[t,e]){return t!==this.key&&(oe(r),this.key=t),e}});var ae="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",Zi="M20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.76,4 13.5,4.11 14.2,4.31L15.77,2.74C14.61,2.26 13.34,2 12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12M7.91,10.08L6.5,11.5L11,16L21,6L19.59,4.58L11,13.17L7.91,10.08Z",Qi="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var Fe={standard:4e3,action:5e3,error:8e3},Ji=0;function ze(){return Ji+=1,`lu-toast-${Ji}`}function xs(r,t,e){let i=r==="error"?Fe.error:Fe.standard;if(t!==void 0&&!Number.isNaN(t)&&t>=0){if(t===0||t===1/0)return 0;i=t}return e?Math.max(i,Fe.action):i}var ne=class{constructor(t={}){this._current=null,this._waiting=[],this._generation=0,this._timer=null,this._deadline=0,this._remaining=0,this._holds=new Set,this._scheduler=t.scheduler??ie,this._onChange=t.onChange}get current(){return this._current?.toast??null}get pending(){return this._waiting.length}show(t){let e=t.id??ze(),i={id:e,dismiss:()=>this.dismiss(e)};if(!t.message)return i;let s=t.actionLabel??"",o=t.onAction,a=s!==""&&o!==void 0,n={id:e,message:t.message,kind:t.kind??"info",actionLabel:a?s:"",onAction:a?o:void 0,durationMs:xs(t.kind,t.durationMs,a)};if(this._current?.toast.id===e)return this._present(n),i;let l=this._waiting.findIndex(u=>u.id===e);return l>=0?this._waiting[l]=n:this._current?this._waiting.push(n):this._present(n),i}dismiss(t){if(t===void 0||this._current?.toast.id===t){this._current&&this._closeCurrent();return}this._waiting=this._waiting.filter(e=>e.id!==t)}pause(t){if(this._holds.has(t))return;let e=this._holds.size===0;this._holds.add(t),e&&this._timer!==null&&(this._remaining=Math.max(0,this._deadline-this._scheduler.now()),this._clearTimer())}resume(t){!this._holds.delete(t)||this._holds.size>0||this._current&&this._current.toast.durationMs>0&&this._arm(this._remaining)}runAction(){let t=this._current?.entry.onAction;return t?(this._closeCurrent(),t(),!0):!1}takeAll(){let t=this._current?[this._current.entry,...this._waiting]:[...this._waiting];return this.clear(),t.map(e=>({id:e.id,message:e.message,kind:e.kind,actionLabel:e.actionLabel,onAction:e.onAction,durationMs:e.durationMs}))}clear(){this._clearTimer(),this._waiting=[],this._holds.clear(),this._current&&(this._current=null,this._onChange?.(null))}_present(t){this._clearTimer(),this._generation+=1,this._current={toast:{id:t.id,message:t.message,kind:t.kind,actionLabel:t.actionLabel,durationMs:t.durationMs,generation:this._generation},entry:t},this._remaining=t.durationMs,t.durationMs>0&&this._holds.size===0&&this._arm(t.durationMs),this._onChange?.(this._current.toast)}_closeCurrent(){this._clearTimer(),this._current=null;let t=this._waiting.shift();t?this._present(t):this._onChange?.(null)}_arm(t){this._clearTimer();let e=this._generation;this._deadline=this._scheduler.now()+t,this._timer=this._scheduler.setTimeout(()=>{this._current?.toast.generation===e&&(this._timer=null,this._closeCurrent())},t)}_clearTimer(){this._timer!==null&&(this._scheduler.clearTimeout(this._timer),this._timer=null)}};var Nt=new Set,tr=!1;function er(r){return Nt.add(r),()=>{Nt.delete(r)}}function $s(r){for(let t of Nt)t.dismiss(r)}function ir(r,t){let e={...t,id:t.id??ze()};if(te(r,"lu-toast",e,{cancelable:!0})){let s,o=1/0;for(let a of Nt){let n=ks(a,r);n<o&&(s=a,o=n)}s?.show(e)}return Nt.size===0&&!tr&&(tr=!0,console.warn("lucent-ha: showToast() found no toast host. Put your content inside the toolkit's root or app-shell element (they show toasts).")),{id:e.id,dismiss:()=>$s(e.id)}}function ks(r,t){let e=0;for(let i=r;i;i=i.parentNode??i.host??null){if(i===t)return e;e+=1}return 1/0}function rr(){return typeof HTMLElement<"u"&&"popover"in HTMLElement.prototype}var j=class extends v{constructor(){super(),this._queue=new ne({onChange:t=>this._onChange(t)}),this._watchingVisibility=!1,this._onVisibility=()=>{document.hidden?this._queue.pause("hidden"):this._queue.resume("hidden")},this._holdPointer=()=>this._queue.pause("pointer"),this._releasePointer=()=>this._queue.resume("pointer"),this._holdFocus=()=>this._queue.pause("focus"),this._releaseFocus=t=>{t.relatedTarget instanceof Node&&this.renderRoot.contains(t.relatedTarget)||this._queue.resume("focus")},this._runAction=()=>{this._queue.runAction()},this._dismiss=()=>this._queue.dismiss(),this.dismissLabel="Dismiss",this._view=null,this._announce=""}connectedCallback(){super.connectedCallback(),this._unregister=er(this)}disconnectedCallback(){super.disconnectedCallback(),this._unregister?.(),this._unregister=void 0,this._queue.clear(),clearTimeout(this._leaveTimer),this._view=null}show(t){return this._queue.show(t)}dismiss(t){this._queue.dismiss(t)}takeAll(){return this._queue.takeAll()}_onChange(t){if(clearTimeout(this._leaveTimer),this._queue.resume("pointer"),this._queue.resume("focus"),t){this._view={toast:t,leaving:!1},this._announce=t.message,this._watchVisibility(!0);return}this._announce="",this._watchVisibility(!1),this._view&&(this._view={toast:this._view.toast,leaving:!0},this._leaveTimer=setTimeout(()=>{this._view=null},re.exit))}_watchVisibility(t){t!==this._watchingVisibility&&(this._watchingVisibility=t,t?(document.addEventListener("visibilitychange",this._onVisibility),this._onVisibility()):(document.removeEventListener("visibilitychange",this._onVisibility),this._queue.resume("hidden")))}updated(t){if(!t.has("_view"))return;let e=this.renderRoot.querySelector(".toast");e&&rr()&&!e.matches(":popover-open")&&e.showPopover()}_renderToast(t){let{toast:e,leaving:i}=t,s=e.kind==="success"?g(Zi,"icon mark"):e.kind==="error"?g(Qi,"icon mark"):c;return h`<div class="toast ${e.kind}${i?" leaving":""}" popover=${rr()?"manual":c}
      @pointerenter=${this._holdPointer} @pointerleave=${this._releasePointer} @focusin=${this._holdFocus} @focusout=${this._releaseFocus}>
      ${s}
      <span class="message">${e.message}</span>
      ${e.actionLabel?h`<button class="text-button action" type="button" @click=${this._runAction}>${e.actionLabel}</button>`:c}
      <button class="icon-button dismiss" type="button" aria-label=${this.dismissLabel} @click=${this._dismiss}>${g(ae)}</button>
    </div>`}render(){let t=this._view;return h`<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this._announce}</div>${t?Gi(t.toast.generation,this._renderToast(t)):c}`}};j.luName="toast";j.properties={dismissLabel:{type:String,attribute:"dismiss-label"},_view:{state:!0},_announce:{state:!0}};j.styles=[S,Y,m`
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
    `];function sr(r,t){return r==="none"&&t==="coarse"?"touch":r==="hover"&&t==="fine"?"fine":"mixed"}function Dt(r,t,e,i){return r>=t-(e?i:0)}function Ss(r,t,e){if(t)return"rail";let i=C.hysteresis;return Dt(r,C.wide,e==="tabs",i)?"tabs":Dt(r,C.compact,e==="tabs"||e==="pills",i)?"pills":"bottom"}function or(r,t){let e=C.hysteresis,i=r.pointer==="touch",s=r.height<=C.short+(t?.short?e:0),o=r.viewportWidth??r.width,a=Dt(o,C.wide,t?.profile==="smart",e),n=r.height>=C.smartMinHeight-(t?.profile==="smart"?e:0),l;return i&&s&&a&&n?l="smart":!Dt(r.width,C.phone,t?.profile&&t.profile!=="phone",e)||i&&s?l="phone":i||!Dt(r.width,C.wide,t?.profile==="desktop",e)?l="tablet":l="desktop",{profile:l,short:s,touch:i,nav:Ss(r.width,s,t?.nav)}}function Ts(){return Ot(ut())}function Cs(){if(typeof matchMedia!="function")return"mixed";let r=matchMedia("(hover: hover)").matches?"hover":matchMedia("(hover: none)").matches?"none":void 0,t=matchMedia("(pointer: fine)").matches?"fine":matchMedia("(pointer: coarse)").matches?"coarse":"none";return sr(r,t)}var le=class{constructor(t,e={}){this.width=0,this.height=0,this.state={profile:"tablet",short:!1,touch:!1,nav:"pills"},this._resolved=!1,this._frame=0,this._refresh=()=>{this._apply(this._host.clientWidth)},this._host=t,this._card=e.mode==="card",this._onChange=e.onChange,t.addController(this)}hostConnected(){typeof ResizeObserver<"u"&&(this._observer=new ResizeObserver(()=>this._schedule()),this._observer.observe(this._host)),this._card||(window.addEventListener("resize",this._refresh),window.addEventListener("orientationchange",this._refresh)),this._apply(this._host.clientWidth)}hostDisconnected(){this._observer?.disconnect(),this._observer=void 0,this._frame&&window.cancelAnimationFrame(this._frame),this._frame=0,window.removeEventListener("resize",this._refresh),window.removeEventListener("orientationchange",this._refresh)}measure(){this._apply(this._host.clientWidth)}_schedule(){this._frame||(this._frame=window.requestAnimationFrame(()=>{this._frame=0,this._apply(this._host.clientWidth)}))}_apply(t){let e=Math.round(t);if(e<=0)return;let i=this.height,s=this._card?1e3:Math.round(window.innerHeight);!this._card&&this._resolved&&s<i&&Ts()&&(s=i);let o=Cs(),a=this._card?e:Math.round(window.innerWidth),n=or({width:e,height:s,viewportWidth:a,pointer:o},this._resolved?this.state:void 0),l=this.state;if(!(!this._resolved||Math.abs(e-this.width)>1||s!==this.height||n.profile!==l.profile||n.short!==l.short||n.touch!==l.touch||n.nav!==l.nav))return;this.width=e,this.height=s,this.state=n,this._resolved=!0;let p=this._host;p.setAttribute("data-lu-profile",n.profile),p.toggleAttribute("data-lu-short",n.short),p.toggleAttribute("data-lu-touch",n.touch),this._card?p.removeAttribute("data-lu-nav"):p.setAttribute("data-lu-nav",n.nav),p.requestUpdate(),this._onChange?.(n)}};var ar=m`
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
`;var K=class extends v{get panelWidth(){return this._profile?.width??0}get profile(){return this._profile?.state}constructor(){super(),this._profile=null,this._profileMode=null,this._stopPresses=null,this._onToast=t=>{let e=this.renderRoot.querySelector("[data-toast]");e&&(e.show(t.detail),t.preventDefault(),t.stopPropagation())},this.mode="card"}connectedCallback(){this._syncProfile(),super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this._stopPresses??=Vi(this)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._stopPresses?.(),this._stopPresses=null}willUpdate(t){t.has("mode")&&this._syncProfile()}_syncProfile(){this._profile&&this._profileMode===this.mode||(this._profile&&(this._profile.hostDisconnected(),this.removeController(this._profile)),this._profile=new le(this,{mode:this.mode==="panel"?"panel":"card",onChange:t=>{this.emit("lu-profile-change",t)}}),this._profileMode=this.mode)}render(){return G`<slot></slot><${this.luTag("toast")} data-toast></${this.luTag("toast")}>`}};K.luName="root";K.luDeps=[j];K.properties={mode:{type:String,reflect:!0}};K.styles=[ar,S,m`
    :host { display: block; container-type: inline-size; color: var(--lu-ink); font-family: var(--lu-font); }
  `];var We=r=>r??c;function As(){return{get top(){return(document.scrollingElement??document.documentElement).scrollTop},scrollTo(r){window.scrollTo({top:r,behavior:"instant"})},target:window,get element(){return document.scrollingElement??document.documentElement}}}function nr(r){let t=r;for(;t;){let e=t.luScroller;if(e&&t!==r)return e;t=t.parentNode??t.host??null}return As()}var ce=class{constructor(t,e){this.phase="closed",this._layer=null,this._reason="api",this._wanted={history:!1,layer:"sheet"},this._effects=t,this._push=e}open(t){this._wanted=t,this.phase==="closed"&&(this._effects.show(),this.phase="open",t.history&&this._push&&(this._layer=this._push(t.layer,e=>this._layerClosed(e))))}close(t){if(this.phase!=="open")return!1;this.phase="closing",this._reason=t,this._effects.setOpen(!1);let e=this._layer;return this._layer=null,e?.open&&e.close(t),this._effects.exit(t),!0}exited(){this.phase==="closing"&&(this.phase="closed",this._effects.closed(this._reason),this._effects.wantsOpen()&&this.open(this._wanted))}dispose(){let t=this._layer;this._layer=null,this.phase="closed",t?.open&&t.close("api")}_layerClosed(t){this._layer=null,this.close(t==="back"?"back":"api")}};function cr(r){return r.scale>1.01?0:Math.max(0,Math.round(r.innerHeight-r.height-r.offsetTop))}function je(r,t){return!r&&t?"target":"container"}function ur(r,t){switch(r){case"ArrowDown":return{direction:1,unit:"line"};case"ArrowUp":return{direction:-1,unit:"line"};case"PageDown":return{direction:1,unit:"page"};case"PageUp":return{direction:-1,unit:"page"};case" ":return{direction:t?-1:1,unit:"page"};case"End":return{direction:1,unit:"edge"};case"Home":return{direction:-1,unit:"edge"};default:return null}}function hr(r,t){let e=Math.max(0,t.scrollHeight-t.height),i=r.unit==="line"?40:r.unit==="page"?Math.round(t.height*.875):1/0;return Math.min(e,Math.max(0,t.top+r.direction*i))}var dr=r=>/Chrome\/\d/.test(r),Es=/^brightness\(\s*(\d*\.?\d+)\s*(%?)\s*\)$/i,lr=r=>!/^(none)?$/i.test(r.trim());function pr(r,t,e){let i=r.trim(),s=Es.exec(i),o=s?Number(s[1])/(s[2]?100:1):Number.NaN;return{dim:o>=0&&o<=1?Math.round((1-o)*1e4)/1e4:null,flatFrost:e&&lr(i)&&lr(t)}}var Ms={"ha-control-slider":!0,"ha-slider":!0,"ha-control-switch":!0,"ha-control-circular-slider":!0,"ha-hs-color-picker":!0,"ha-map":!0,"lu-slider":!0},Ls={"":!0,text:!0,search:!0,email:!0,url:!0,tel:!0,password:!0,number:!0},Ps={button:!0,a:!0,input:!0,select:!0,textarea:!0,summary:!0};function Hs(r){return r.scrollTop>0||r.noDrag||r.editable||r.tag==="textarea"||r.tag==="select"?!0:r.tag==="input"?r.inputType==="range"||Ls[r.inputType]===!0:Ms[r.tag]===!0||r.tag.endsWith("-lu-slider")}function Ke(r,t){let e=!1,i=!1;for(let s of r){if(s.handle)return"handle";s.grab&&(e=!0),(s.noDrag||s.role==="menuitem"||Ps[s.tag]===!0)&&(i=!0)}return t?e&&!i?"handle":r.some(Hs)?"none":"swipe":"none"}function mr(r){return Math.max(.5,1-r/400)}var ue=class{constructor(){this.distance=0,this.via="handle",this._phase="idle",this._id=-1,this._x=0,this._y=0,this._threshold=T.handleDismiss,this._endedAt=-1/0}get active(){return this._phase!=="idle"}get dragging(){return this._phase==="drag"}begin(t,e,i,s){return s==="none"||this._phase==="drag"?"none":(this._id=t,s==="handle"?(this._engage(i,"handle",T.handleDismiss),"engaged"):(this._phase="candidate",this._x=e,this._y=i,"candidate"))}move(t,e,i){if(this._phase==="idle"||t!==this._id)return"none";if(this._phase==="candidate"){let s=e-this._x,o=i-this._y;return Math.abs(s)<T.slop&&Math.abs(o)<T.slop?"pending":o>=T.slop&&o>Math.abs(s)?(this._engage(i,"swipe",T.anywhereDismiss),"engaged"):(this._phase="idle","none")}return this.distance=Math.max(0,i-this._y),"drag"}end(t,e){if(t!==this._id)return"none";let i=this._phase==="drag";return this._phase="idle",i?((this.via==="swipe"||this.distance>=T.slop)&&(this._endedAt=e),this.distance>=this._threshold?"dismiss":"reset"):"none"}cancel(){let t=this._phase==="drag";return this._phase="idle",t}swallowsClick(t){return t-this._endedAt<=T.clickGuardMs}_engage(t,e,i){this._phase="drag",this._y=t,this._threshold=i,this.via=e,this.distance=0}};function fr(r,t){let e=[];for(let i of r){if(i===t)break;i instanceof Element&&e.push({tag:i.localName,role:i.getAttribute("role")??"",inputType:i instanceof HTMLInputElement?i.type:"",scrollTop:i.scrollTop,handle:i.hasAttribute("data-sheet-handle"),grab:i.hasAttribute("data-sheet-grab"),noDrag:i.hasAttribute("data-no-sheet-drag"),editable:i instanceof HTMLElement&&i.isContentEditable})}return e}var he=class{constructor(t,e){this._model=new ue,this._panel=null,this._onTouchStart=i=>{let s=this._panel,o=i.changedTouches[0];if(!s||!o)return;if(i.touches.length>1){this._model.cancel()&&this._springBack();return}if(!this._options.enabled())return;let a=Ke(fr(i.composedPath(),s),!0);this._model.begin(o.identifier,o.clientX,o.clientY,a)==="engaged"&&this._grab(s)},this._onTouchMove=i=>{let s=this._panel,o=i.changedTouches[0];if(!s||!o||!this._model.active)return;let a=this._model.move(o.identifier,o.clientX,o.clientY);a==="engaged"&&this._grab(s),!(a!=="engaged"&&a!=="drag")&&(i.cancelable&&i.preventDefault(),this._follow(s))},this._onTouchEnd=i=>{let s=i.changedTouches[0];s&&this._release(this._model.end(s.identifier,performance.now()))},this._onTouchCancel=()=>{this._model.cancel()&&this._springBack()},this._onPointerDown=i=>{let s=this._panel;if(!s||i.pointerType==="touch"||i.button!==0||!this._options.enabled())return;let o=Ke(fr(i.composedPath(),s),!1);this._model.begin(i.pointerId,i.clientX,i.clientY,o)==="engaged"&&(i.preventDefault(),s.setPointerCapture(i.pointerId),this._grab(s))},this._onPointerMove=i=>{let s=this._panel;!s||i.pointerType==="touch"||this._model.move(i.pointerId,i.clientX,i.clientY)==="drag"&&this._follow(s)},this._onPointerUp=i=>{if(i.pointerType==="touch")return;let s=this._panel;s?.hasPointerCapture(i.pointerId)&&s.releasePointerCapture(i.pointerId),this._release(this._model.end(i.pointerId,performance.now()))},this._onPointerCancel=i=>{i.pointerType!=="touch"&&this._model.cancel()&&this._springBack()},this._onClick=i=>{this._model.swallowsClick(performance.now())&&(i.preventDefault(),i.stopPropagation())},this._host=t,this._options=e,t.addController(this)}hostConnected(){this._sync()}hostUpdated(){this._sync()}hostDisconnected(){this.abort(),this.clear(),this._detach()}abort(){this._model.cancel()}clear(){clearTimeout(this._resetTimer);let t=this._panel?.style;t&&(t.transform="",t.opacity="",t.transition="",t.willChange="")}_sync(){let t=this._options.panel();t!==this._panel&&(this._detach(),t&&this._attach(t))}_attach(t){this._panel=t,t.addEventListener("touchstart",this._onTouchStart,{passive:!0}),t.addEventListener("touchmove",this._onTouchMove,{passive:!1}),t.addEventListener("touchend",this._onTouchEnd),t.addEventListener("touchcancel",this._onTouchCancel),t.addEventListener("pointerdown",this._onPointerDown),t.addEventListener("pointermove",this._onPointerMove),t.addEventListener("pointerup",this._onPointerUp),t.addEventListener("pointercancel",this._onPointerCancel),t.addEventListener("click",this._onClick,!0)}_detach(){let t=this._panel;t&&(t.removeEventListener("touchstart",this._onTouchStart),t.removeEventListener("touchmove",this._onTouchMove),t.removeEventListener("touchend",this._onTouchEnd),t.removeEventListener("touchcancel",this._onTouchCancel),t.removeEventListener("pointerdown",this._onPointerDown),t.removeEventListener("pointermove",this._onPointerMove),t.removeEventListener("pointerup",this._onPointerUp),t.removeEventListener("pointercancel",this._onPointerCancel),t.removeEventListener("click",this._onClick,!0),this._panel=null)}_grab(t){clearTimeout(this._resetTimer),t.style.transition="none",t.style.willChange="transform, opacity"}_follow(t){let e=this._model.distance;t.style.transform=`translate3d(0, ${e}px, 0)`,t.style.opacity=String(mr(e))}_release(t){t==="dismiss"?this._options.onDismiss():t==="reset"&&this._springBack()}_springBack(){let t=this._panel;if(t){if(Bi()){this.clear();return}t.style.transition=`transform ${T.resetMs}ms var(--lu-ease), opacity ${T.resetMs}ms var(--lu-ease)`,t.style.transform="translate3d(0, 0, 0)",t.style.opacity="1",this._resetTimer=setTimeout(()=>this.clear(),T.resetMs)}}};var vr=`(max-width: ${C.compact-.02}px)`,Rs=`(min-width: ${C.wide}px), (min-width: ${C.compact}px) and (max-height: ${C.short}px)`,Is=120,Os=600,gr=!1,Ns='input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], [role="listbox"], [role="combobox"], [role="menu"], [role="radiogroup"]',Ds='button, a[href], summary, [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"]';function br(r,t){if(r.scrollHeight<=r.clientHeight)return!1;let e=getComputedStyle(r).overflowY;return e!=="auto"&&e!=="scroll"?!1:t<0?r.scrollTop>0:r.scrollTop+r.clientHeight<r.scrollHeight-1}var X=class extends v{constructor(){super(),this._opener=null,this._scrimDown=!1,this._scrimUp=!1,this._exitToken=0,this._tracking=!1,this._inset=0,this._viewportFrame=0,this._haIntent="scrim",this._haClosedItself=!1,this._liftedAutofocus=[],this._scroller=null,this._lockedTop=0,this._themeWatch=null,this._onToast=t=>{if(this._lifecycle.phase!=="open")return;let e=this._toastHost;e&&(t.preventDefault(),t.stopPropagation(),e.show(t.detail))},this._onCancel=t=>{t.preventDefault(),this._lifecycle.close("escape")},this._onNativeClose=()=>{this._lifecycle.phase==="open"&&!this._dialog?.open&&this._lifecycle.close("api")},this._onScrimDown=t=>{this._scrimDown=t.target===t.currentTarget,this._scrimUp=!1},this._onScrimUp=t=>{this._scrimUp=t.target===t.currentTarget},this._onScrimClick=t=>{this._scrimDown&&this._scrimUp&&t.target===t.currentTarget&&this._lifecycle.close("scrim"),this._scrimDown=!1,this._scrimUp=!1},this._onWheel=t=>{if(t.ctrlKey||Math.abs(t.deltaX)>Math.abs(t.deltaY))return;let e=t.deltaY<0?-1:1;for(let i of t.composedPath()){if(i===t.currentTarget)break;if(i instanceof HTMLElement&&br(i,e))return}t.preventDefault()},this._onKeydown=t=>{if(t.defaultPrevented||t.ctrlKey||t.metaKey||t.altKey)return;let e=ur(t.key,t.shiftKey);if(!e)return;let i=t.composedPath(),s=i[0];if(s instanceof Element&&(s.matches(Ns)||t.key===" "&&s.matches(Ds)))return;for(let a of i){if(a===t.currentTarget)break;if(a instanceof HTMLElement&&br(a,e.direction))return}t.preventDefault();let o=this.renderRoot.querySelector(".body");o&&o.scrollTo({top:hr(e,{top:o.scrollTop,height:o.clientHeight,scrollHeight:o.scrollHeight})})},this._onPageScroll=()=>{let t=this._scroller;t&&t.top!==this._lockedTop&&t.scrollTo(this._lockedTop)},this._onFooterSlot=t=>{this._hasFooter=t.target.assignedElements({flatten:!0}).length>0},this._onViewport=()=>{this._viewportFrame||(this._viewportFrame=requestAnimationFrame(()=>{this._viewportFrame=0;let t=window.visualViewport,e=this._dialog;if(!t||!e)return;let i=cr({innerHeight:window.innerHeight,height:t.height,offsetTop:t.offsetTop,scale:t.scale});if(i===this._inset)return;let s=i>this._inset;this._inset=i,e.style.setProperty("--lu-keyboard-inset",`${i}px`);let o=ut();s&&Ot(o)&&o?.scrollIntoView({block:"nearest",inline:"nearest"})}))},this._noteHaIntent=t=>{t.type==="keydown"?t.key==="Escape"&&(this._haIntent="escape"):t.composedPath().some(e=>e instanceof Element&&e.getAttribute("data-dialog")==="close")&&(this._haIntent="button")},this._onHaOpened=t=>{if(t.target!==t.currentTarget)return;let e=this._liftedAutofocus.length>0||Ve(),i=this._liftedAutofocus.length>0?this._liftedAutofocus:Array.from(this.querySelectorAll("[autofocus]"));this._restoreAutofocus(),je(e,i.length>0)==="target"?i[0]?.focus({preventScroll:!0}):Ot(ut())&&ut()?.blur()},this._onHaClosed=t=>{t.target===t.currentTarget&&(this._lifecycle.phase==="open"?(this._haClosedItself=!0,this._lifecycle.close(this._haIntent)):this._lifecycle.phase==="closing"&&(this._exitToken+=1,this._lifecycle.exited()))},this.open=!1,this.heading="",this.subheading="",this.closeLabel="Close",this.layer="sheet",this.history=!0,this.engine="auto",this._engine="native",this._haShown=!1,this._haOpen=!1,this._hasFooter=!1,this._lifecycle=new ce({show:()=>this._present(),exit:t=>this._leave(t),closed:t=>this._finish(t),setOpen:t=>{this.open=t},wantsOpen:()=>this.open},Xi),this._swipe=new he(this,{panel:()=>this.renderRoot.querySelector(".panel"),enabled:()=>this._engine==="native"&&this._lifecycle.phase==="open"&&matchMedia(vr).matches,onDismiss:()=>{this._lifecycle.close("swipe")}})}connectedCallback(){super.connectedCallback(),this.addEventListener("lu-toast",this._onToast),this.hasUpdated&&this.open&&this._sync()}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("lu-toast",this._onToast),this._exitToken+=1,this._lifecycle.dispose(),this._reset()}show(){this.open=!0}close(t="api"){this._lifecycle.close(t)}updated(t){t.has("open")&&this._sync()}_sync(){if(!this.open){this._lifecycle.close("api");return}if(this._lifecycle.phase==="closed"){let t=this._pickEngine();if(t!==this._engine){this._engine=t,this.updateComplete.then(()=>this._sync());return}}this._lifecycle.open({history:this.history,layer:this.layer||"sheet"})}_pickEngine(){if(this.engine==="native")return"native";let t=customElements.get("ha-adaptive-dialog")!==void 0;return this.engine==="ha"&&!t&&!gr&&(gr=!0,console.warn(`lucent-ha: <lu-sheet engine="ha"> needs Home Assistant's <ha-adaptive-dialog>, which this page does not have. Using the native dialog.`)),t?"ha":"native"}get _dialog(){return this.renderRoot.querySelector("dialog")}_present(){this._opener=ut();let t=Ve(),e=Array.from(this.querySelectorAll("[autofocus]"));if(t&&this._liftAutofocus(e),this._engine==="ha"){this._haClosedItself=!1,this._haIntent="scrim",this._haShown=!0,this._haOpen=!0,this._lockPage(!0);return}let i=this._dialog;if(!i)throw new Error("lucent-ha: a sheet was opened before it was rendered.");i.removeAttribute("data-leaving"),this._swipe.clear(),this._setLook(i);try{i.showModal()}finally{this._restoreAutofocus()}this.renderRoot.querySelector(".body")?.scrollTo({top:0}),((je(t,e.length>0)==="target"?e[0]:void 0)??i).focus({preventScroll:!0}),this._trackViewport(!0),this._watchTheme(!0),this._lockPage(!0)}_setLook(t){let e=getComputedStyle(this),i=pr(e.getPropertyValue("--lu-scrim-blur"),e.getPropertyValue("--lu-sheet-blur"),dr(navigator.userAgent));t.toggleAttribute("data-dim",i.dim!==null),i.dim===null?t.style.removeProperty("--_dim"):t.style.setProperty("--_dim",String(i.dim)),t.toggleAttribute("data-flat-frost",i.flatFrost)}_watchTheme(t){if(!t){this._themeWatch?.disconnect(),this._themeWatch=null;return}this._themeWatch||(this._themeWatch=new MutationObserver(()=>{let e=this._dialog;e?.open&&this._setLook(e)}),this._themeWatch.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class"]}))}_liftAutofocus(t){this._liftedAutofocus=t;for(let e of t)e.removeAttribute("autofocus")}_restoreAutofocus(){for(let t of this._liftedAutofocus)t.setAttribute("autofocus","");this._liftedAutofocus=[]}_leave(t){this._swipe.abort(),this._lockPage(!1);for(let o of this._toastHost?.takeAll()??[])ir(this,o);this._exitToken+=1;let e=this._exitToken,i=()=>{e===this._exitToken&&this._lifecycle.exited()};if(this._engine==="ha"){this._haOpen=!1,this._haClosedItself?queueMicrotask(i):this._exitTimer=setTimeout(i,Os);return}this._dialog?.setAttribute("data-leaving",t==="swipe"?"swipe":"");let s=Array.from(this.renderRoot.querySelectorAll(".scrim, .panel"),o=>o.getAnimations()).flat();this._exitTimer=setTimeout(i,re.exit+Is),Promise.allSettled(s.map(o=>o.finished)).then(i)}_finish(t){this._reset();let e=this._opener;this._opener=null,e?.isConnected&&e.focus({preventScroll:!0}),this.emit("lu-close",{reason:t})}_reset(){clearTimeout(this._exitTimer),this._restoreAutofocus(),this._lockPage(!1),this._trackViewport(!1),this._watchTheme(!1),this._haShown=!1,this._haOpen=!1;let t=this._dialog;t&&(t.close(),t.removeAttribute("data-leaving")),this._swipe.clear()}get _toastHost(){return this.renderRoot.querySelector(".toasts")}_lockPage(t){if(t!==(this._scroller!==null)){if(t){let e=nr(this);this._scroller=e,this._lockedTop=e.top,e.target.addEventListener("scroll",this._onPageScroll,{passive:!0});return}this._scroller?.target.removeEventListener("scroll",this._onPageScroll),this._scroller=null}}_trackViewport(t){let e=window.visualViewport;if(!(!e||t===this._tracking)){if(this._tracking=t,t){e.addEventListener("resize",this._onViewport),e.addEventListener("scroll",this._onViewport),this._onViewport();return}e.removeEventListener("resize",this._onViewport),e.removeEventListener("scroll",this._onViewport),cancelAnimationFrame(this._viewportFrame),this._viewportFrame=0,this._inset=0,this._dialog?.style.removeProperty("--lu-keyboard-inset")}}_renderToasts(){return G`<${this.luTag("toast")} class="toasts"></${this.luTag("toast")}>`}_renderHa(){return G`<ha-adaptive-dialog .open=${this._haOpen} header-title=${this.heading} header-subtitle=${We(this.subheading||void 0)}
      @opened=${this._onHaOpened} @closed=${this._onHaClosed} @keydown=${{handleEvent:this._noteHaIntent,capture:!0}} @click=${{handleEvent:this._noteHaIntent,capture:!0}}>
      <slot name="actions" slot="headerActionItems"></slot>
      <slot></slot>
      <slot name="footer" slot="footer"></slot>
      ${this._renderToasts()}
    </ha-adaptive-dialog>`}_renderNative(){return G`<dialog tabindex="-1" aria-modal="true" aria-labelledby=${We(this.heading?"title":void 0)}
      @cancel=${this._onCancel} @close=${this._onNativeClose} @wheel=${this._onWheel} @keydown=${this._onKeydown}>
      <div class="dim" aria-hidden="true"></div>
      <div class="scrim" @pointerdown=${this._onScrimDown} @pointerup=${this._onScrimUp} @click=${this._onScrimClick}>
        <section class="panel${this._hasFooter?" has-footer":""}">
          <div class="grab" data-sheet-grab>
            <div class="handle" data-sheet-handle aria-hidden="true"></div>
            <header class="head">
              <div class="titles">
                ${this.heading?G`<h2 id="title">${this.heading}</h2>`:c}
                ${this.subheading?G`<p class="sub">${this.subheading}</p>`:c}
              </div>
              <div class="actions"><slot name="actions"></slot></div>
              <button class="icon-button close" type="button" aria-label=${this.closeLabel} @click=${()=>this._lifecycle.close("button")}>${g(ae)}</button>
            </header>
          </div>
          <div class="body"><slot></slot></div>
          <footer class="footer"><slot name="footer" @slotchange=${this._onFooterSlot}></slot></footer>
        </section>
      </div>
      ${this._renderToasts()}
    </dialog>`}render(){return this._engine==="ha"?this._haShown?this._renderHa():c:this._renderNative()}};X.luName="sheet";X.luDeps=[j];X.properties={open:{type:Boolean,reflect:!0},heading:{type:String},subheading:{type:String},closeLabel:{type:String,attribute:"close-label"},layer:{type:String},history:{converter:{fromAttribute:r=>r!=="false"}},engine:{type:String},_engine:{state:!0},_haShown:{state:!0},_haOpen:{state:!0},_hasFooter:{state:!0}};X.styles=[S,Y,m`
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
      @media ${rt(vr)} {
        .scrim { align-items: flex-end; padding: 0 0 var(--lu-keyboard-inset, 0px); }
        .panel { --_pad-bottom: var(--lu-safe-bottom, 0px); width: 100%; max-height: min(var(--lu-sheet-max, 90dvh), 100%); padding-inline: var(--lu-safe-left, 0px) var(--lu-safe-right, 0px); border-bottom-width: 0; border-radius: var(--lu-radius-sheet) var(--lu-radius-sheet) 0 0; }
        .handle { display: grid; }
        .head { padding-top: 0; }
      }

      /* Side pane (wide and short screens): full height, against the screen edge, rounded on the inner side. */
      @media ${rt(Rs)} {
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
      dialog[data-leaving="swipe"] .scrim, dialog[data-leaving="swipe"] .dim { animation-duration: ${rt(`${T.dismissMs}ms`)}; }
      dialog[data-leaving="swipe"] .panel { animation: panel-swipe-out ${rt(`${T.dismissMs}ms`)} var(--lu-ease-exit) both; }
      @media (prefers-reduced-motion: reduce) {
        dialog[data-leaving="swipe"] .panel { animation: panel-out var(--lu-motion-exit) var(--lu-ease-exit) both; }
      }
    `];function Us(r){let t=r,e=typeof r=="string"?r:t?.body?.message??t?.message;return typeof e=="string"&&e!==""?e:"That didn't work. Try again."}var Ut=class{constructor(t){this.all=new Map,this.echoes=new Map,this.timers=new Map,this.options={explain:Us,echoMs:12e3,refused:"That didn't take. Try again.",...t}}get(t){return this.all.get(t)}busy(t){return this.all.get(t)?.state==="busy"}pending(t){let e=this.all.get(t)?.state;return e==="busy"||e==="sent"}error(t){return this.all.get(t)?.message??""}shown(t,e){let i=this.all.get(t);return i&&i.state!=="failed"?i.value:e}async run(t,e,i,s){let o={state:"busy",value:e,message:""};this.set(t,o);try{let a=await i();return this.all.get(t)!==o||(!s||s()===e?this.clear(t):(this.set(t,{state:"sent",value:e,message:""}),this.echoes.set(t,s),this.timers.set(t,setTimeout(()=>this.fail(t,e,this.options.refused),this.options.echoMs)))),a}catch(a){this.all.get(t)===o&&this.fail(t,e,this.options.explain(a));return}}settle(){for(let[t,e]of[...this.echoes])e()===this.all.get(t)?.value&&this.clear(t)}fail(t,e,i){this.set(t,{state:"failed",value:e,message:i})}clear(t){this.stop(t),this.all.delete(t)&&this.options.changed()}dispose(){for(let t of[...this.timers.keys()])this.stop(t);this.all.clear()}set(t,e){this.stop(t),this.all.set(t,e),this.options.changed()}stop(t){clearTimeout(this.timers.get(t)),this.timers.delete(t),this.echoes.delete(t)}};var tt=se(class extends vt{constructor(r){if(super(r),r.type!==ct.PROPERTY&&r.type!==ct.ATTRIBUTE&&r.type!==ct.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Yi(r))throw Error("`live` bindings can only contain a single expression")}render(r){return r}update(r,[t]){if(t===P||t===c)return t;let e=r.element,i=r.name;if(r.type===ct.PROPERTY){if(t===e[i])return P}else if(r.type===ct.BOOLEAN_ATTRIBUTE){if(!!t===e.hasAttribute(i))return P}else if(r.type===ct.ATTRIBUTE&&e.getAttribute(i)===t+"")return P;return oe(r),t}});function wr(r,t){let e=r.config?.unit_system?.temperature;return e==="°F"||e==="°C"?e:Number(t?.attributes.min_temp)>=60?"°F":"°C"}var _t=(r,t)=>t==="°F"?(r-32)*5/9:r,H=(r,t)=>Math.round(t==="°F"?r*9/5+32:r),E=(r,t)=>`${H(r,t)}${t}`;function Vs(r){let t=r.locale?.time_format;return t==="12"?!0:t==="24"?!1:void 0}var yr=new Map;function _r(r,t,e){let i=`${r} ${t} ${e}`,s=yr.get(i);return s||(s=new Intl.DateTimeFormat(r,{hour:"numeric",...e?{minute:"2-digit"}:{},...t===void 0?{}:{hour12:t}}),yr.set(i,s)),s}function N(r,t){let e=r.locale?.language??r.language??"en",i=Vs(r),o=!(_r(e,i,!1).resolvedOptions().hour12===!0)||new Date(t).getMinutes()!==0;return _r(e,i,o).format(t).replace(/[\u00a0\u202f]/g," ")}function xr(r){let t=Math.round(r/6e4);if(t<60)return`${t} min`;let e=Math.floor(t/60),i=t%60;return e>=3||i<5?`${Math.round(t/60)} h`:`${e} h ${i} min`}var b=27,y=55,Vt=54,wt=1,xt=23,qs=8,Bs=["online","enabling","no_controls","reconnecting","no_wifi","no_power","offline"];function k(r,t,e){let i=t[e],s=i?r.states[i]:void 0;return s&&s.state!=="unavailable"&&s.state!=="unknown"?s:void 0}var ht=r=>{if(r===null||r===""||r===void 0)return null;let t=Number(r);return Number.isFinite(t)?t:null},$r=r=>r?r.state==="on":null;function Fs(r,t,e){let i=k(r,t,"connection")?.state;return i&&Bs.includes(i)&&(e||i==="no_power"||i==="no_wifi"||i==="offline"||i==="reconnecting")?i:!e||k(r,t,"connected")?.state==="off"?"offline":k(r,t,"controls")?.state==="off"?"no_controls":"online"}function kr(r,t){let e=k(r,t,"climate"),i=wr(r,e),s=Fs(r,t,e),o=s!=="no_wifi"&&s!=="no_power"&&s!=="offline",a=e?.attributes??{},n=e?.state==="heat",l=ht(a.temperature),u=q=>{let I=ht(q?.state);return I===null?null:_t(I,String(q?.attributes.unit_of_measurement??i))},p=null;if(n)if(t.temperature)p=u(k(r,t,"temperature"));else{let q=ht(a.current_temperature);p=q===null?null:_t(q,i)}let d=k(r,t,"remaining"),f=ht(d?.state),$=d?.attributes.unit_of_measurement==="h"?60:d?.attributes.unit_of_measurement==="s"?1/60:1,_=n&&d&&f!==null?Date.parse(d.last_changed)+(f*$+1)*6e4:null,mt=k(r,t,"start")?.state,ft=k(r,t,"repeat")?.state,R=k(r,t,"powerCut"),it=R?Date.parse(R.state):NaN,L=typeof R?.attributes.power_back=="string"?Date.parse(R.attributes.power_back):NaN,V=R?.attributes.settings_restored,A=k(r,t,"unit")?.state;return{unit:i,link:s,reachable:o,usable:o&&s!=="no_controls"&&e!==void 0,power:n,heating:n&&a.hvac_action==="heating",targetC:l===null?null:Math.round(_t(l,i)),measuredC:p,returnsToC:ht(k(r,t,"fast")?.attributes.returns_to),fast:$r(k(r,t,"fast")),sleep:$r(k(r,t,"sleep")),hours:ht(k(r,t,"timer")?.state),endsAt:_,schedule:{on:k(r,t,"schedule")?.state==="on",start:mt?mt.slice(0,5):null,hours:ht(k(r,t,"duration")?.state),repeat:ft==="once"||ft==="daily"?ft:null},stages:["stage1","stage2","stage3","stage4"].map(q=>{let I=u(k(r,t,q));return I===null?null:Math.round(I)}),displayUnit:A==="celsius"?"°C":A==="fahrenheit"?"°F":null,powerCut:Number.isFinite(it)?{at:it,back:Number.isFinite(L)?L:null,restored:typeof V=="boolean"?V:null}:null}}var Sr=(r,t)=>r!==null&&t!==null&&Math.abs(t-r)<=6e4?r:t;function de(r,t,e){let[i=0,s=0]=t.split(":").map(Number),o=new Date(r);return o.setDate(o.getDate()+e),o.setHours(i,s,0,0),o.getTime()}function Xe(r,t){if(!r.on||!r.start)return null;let e=de(t,r.start,0);return e>t?e:de(t,r.start,1)}function zs(r,t){if(!r.on||!r.start||r.hours===null)return null;let e=de(t,r.start,0),i=e<=t?e:de(t,r.start,-1);return t<i+r.hours*36e5?i:null}function Tr(r,t){let e=zs(r.schedule,t),i=r.powerCut;return e===null||r.power||!i?null:i.at<=e&&(i.back===null||i.back>=e)?e:null}function Cr(r,t){let e=new Date(r),i=new Date(t);return e.toDateString()===i.toDateString()?e.getHours()>=18?"tonight":"today":e.getHours()<5&&i.getHours()>=5?"tonight":"tomorrow"}var pe=r=>r.heating&&(r.measuredC===null||r.targetC===null||r.targetC-r.measuredC>1.5);function Ar(r,t){let e=(t-r)/qs;return e<1?0:Math.ceil(e)}function Er(r,t,e,i){return t.link==="no_wifi"?{headline:"Off Wi-Fi",line:"The bed has power but lost the Wi-Fi"}:t.link==="no_power"?{headline:"No power",line:"Check its plug. The schedule comes back by itself"}:t.link==="offline"?{headline:"Not connected",line:"Check its plug and the Wi-Fi"}:t.link==="reconnecting"?{headline:"Reconnecting",line:"Back in a moment"}:t.power?Ws(t,i):js(r,t,e)}function Ws(r,t){let{unit:e,measuredC:i,targetC:s}=r,o=i===null?null:E(i,e);if(r.fast){if(t===null)return{headline:"Fast heat",line:`On its way to ${E(y,e)}`};let n=E(t,e);return{headline:"Fast heat",line:o?`${o} now, then back to ${n}`:`Then back to ${n}`}}if(r.sleep)return{headline:"Sleep",line:o?`${o} now, cooler in steps`:"Cooler in steps"};if(pe(r)){if(i===null||s===null)return{headline:"Warming up",line:"Just switched on"};let n=Ar(i,s);return{headline:"Warming up",line:`${o} now, ${n===0?"almost there":`ready in about ${n} min`}`}}if(i!==null&&s!==null&&i-s>1.5)return{headline:`Cooling to ${E(s,e)}`,line:`${o} now`};let a=s===null?"":`Holding ${E(s,e)}`;return{headline:"Warm",line:o?`${o} now`:a}}function js(r,t,e){let i=Tr(t,e);if(i!==null)return{headline:"Off",line:`Missed the ${N(r,i)} start, the power was out`};let s=Xe(t.schedule,e);return s!==null?{headline:"Off",line:`Warms up ${Cr(s,e)} at ${N(r,s)}`}:{headline:"Off",line:t.hours===null?"":`Runs for ${t.hours} h when you start it`}}var Ks={online:"Connected",enabling:"Connected, getting the buttons ready",no_controls:"Connected, but the buttons do not reach the bed",reconnecting:"Reconnecting",no_wifi:"The bed lost the Wi-Fi",no_power:"The bed has no power",offline:"Not connected"},Mr=r=>Ks[r];function Lr(r,t,e){if(!t)return"None seen";let i=new Date(t.at),s=new Date(e);s.setDate(s.getDate()-1);let o=i.toDateString()===new Date(e).toDateString()?"Today":i.toDateString()===s.toDateString()?"Yesterday":i.toLocaleDateString(r.locale?.language??"en",{month:"short",day:"numeric"}),a=t.restored===null?"":t.restored?", schedule put back":", schedule not put back yet";return`${o} at ${N(r,t.at)}${a}`}function Pr(r,t){let e=Xe(r,t);return e!==null&&e-t<=36e5}function me(r,t,e=0){let[i=0,s=0]=t.split(":").map(Number),o=new Date(2e3,0,1,i+e,s);return N(r,o.getTime())}function Hr(r,t){if(!t.on||!t.start)return"No schedule";let e=t.repeat==="once"?"Once":"Every day",i=me(r,t.start);return t.hours===null?`${e} at ${i}`:`${e}, ${i} to ${me(r,t.start,t.hours)}`}function Rr(r,t){if(!t.on)return"Off. The bed warms only when you start it";if(!t.start||t.hours===null)return"Pick a start time and how long it runs";let e=t.repeat==="once"?"once":"every day";return`Warms from ${me(r,t.start)} to ${me(r,t.start,t.hours)}, ${e}`}var x=864e5,Ir=[["climate","climate"],["temperature","temperature"],["connection","connection"]];async function Or(r,t,e){let i=Ir.map(([,a])=>t[a]).filter(a=>!!a),s=await r.callWS({type:"history/history_during_period",start_time:new Date(e-x).toISOString(),end_time:new Date(e).toISOString(),entity_ids:i,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),o=a=>(a?s[a]??[]:[]).map(n=>({at:(n.lc??n.lu??0)*1e3,value:n.s}));return{climate:o(t.climate),temperature:o(t.temperature),connection:o(t.connection)}}function Ye(r,t,e,i){let s=!1;for(let[o,a]of Ir){let n=e[a],l=n?t.states[n]:void 0;if(!l)continue;let u=r[o],p=u[u.length-1];if(p?.value===l.state)continue;let d=Date.parse(l.last_changed);for(u.push({at:Number.isFinite(d)?Math.max(d,p?.at??0):i,value:l.state});u.length>1&&u[1].at<=i-x;)u.shift();s=!0}return s}function Xs(r,t){return t==="no_power"||t==="no_wifi"||t==="offline"?t:r==="heat"?"warm":r==="off"?"off":r===null?null:"offline"}function Nr(r,t,e,i){let s=[...r.climate.map(u=>({...u,key:0})),...r.temperature.map(u=>({...u,key:1})),...r.connection.map(u=>({...u,key:2}))].sort((u,p)=>u.at-p.at),o=[null,null,null],a=[],n=t,l=u=>{let p=Math.min(u,e);if(p<=n)return;let d=Xs(o[0]??null,o[2]??null);if(d){let f=d==="warm"&&o[1]!==null?Number(o[1]):NaN,$=Number.isFinite(f)?_t(f,i):null,_=a[a.length-1];_&&_.to===n&&_.kind===d&&_.tempC===$?_.to=p:a.push({from:n,to:p,kind:d,tempC:$})}n=p};for(let u of s)u.at>n&&l(u.at),o[u.key]=u.value;return l(e),a}function Dr(r){return r.reduce((t,e)=>e.kind==="warm"?t+e.to-e.from:t,0)}function fe(r,t){return r.find(e=>t>=e.from&&t<=e.to)??null}var Ys={climate:"mat",fast:"fast_heat",sleep:"sleep_mode",timer:"timer",remaining:"timer_remaining",temperature:"temperature",schedule:"schedule",start:"schedule_start",duration:"schedule_duration",repeat:"schedule_repeat",stage1:"sleep_stage_1",stage2:"sleep_stage_2",stage3:"sleep_stage_3",stage4:"sleep_stage_4",unit:"display_unit",connection:"connection",powerCut:"last_power_cut",connected:"connected",controls:"controls_ready",refresh:"refresh"},Gs=new Map(Object.entries(Ys).map(([r,t])=>[t,r]));function Ur(r,t){let e={climate:t},i=r.entities[t]?.device_id;if(!i)return e;for(let s of Object.values(r.entities)){if(!s||s.device_id!==i||s.platform!==void 0&&s.platform!=="catmat")continue;let o=s.translation_key?Gs.get(s.translation_key):void 0;o&&o!=="climate"&&(e[o]=s.entity_id)}return e}var Zs=400,Qs=5e3,Js=6e4,to=10*6e4,eo=["climate","temperature","connection"],ge=class{constructor(){this.roles={};this.mat=null;this.backC=null;this.endsAt=null;this.series=null;this.seriesAt=0;this.slowStart=!1;this.ops=new Ut({changed:()=>this.changed(),refused:"The bed did not take that. Try again."});this.entity="";this.registry=null;this.seen=[];this.listeners=new Set;this.waiting=new Map;this.visible=!1;this.loading=!1;this.loadedAt=0}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}changed(){for(let t of this.listeners)t()}update(t,e){let i=this.hass?.locale!==t.locale||this.hass?.themes!==t.themes;this.hass=t;let s=i;(e!==this.entity||t.entities!==this.registry)&&(e!==this.entity&&this.reset(),this.entity=e,this.registry=t.entities,this.roles=Ur(t,e),s=!0);let o=Object.values(this.roles);o.length!==this.seen.length&&(s=!0);for(let a=0;a<o.length;a++){let n=t.states[o[a]];n!==this.seen[a]&&(s=!0),this.seen[a]=n}this.seen.length=o.length,s&&(this.read(),this.changed())}read(){let t=this.mat,e=this.mat=kr(this.hass,this.roles);this.endsAt=e.endsAt=Sr(this.endsAt,e.endsAt),e.returnsToC!==null?this.backC=e.returnsToC:e.targetC!==null&&e.targetC<y&&e.fast===!1&&(this.backC=e.targetC),!e.reachable&&t?.reachable&&this.forget(),this.ops.settle(),e.link!=="enabling"?(clearTimeout(this.enabling),this.enabling=void 0,this.slowStart=!1):!this.enabling&&!this.slowStart&&(this.enabling=setTimeout(()=>{this.enabling=void 0,this.slowStart=!0,this.changed()},Qs)),this.series&&Ye(this.series,this.hass,this.roles,Date.now())&&this.seriesAt++}forget(){for(let[t,e]of this.waiting)clearTimeout(e.timer),e.skip(),this.ops.clear(t);this.waiting.clear()}reset(){this.forget(),this.ops.dispose(),this.seen=[],this.mat=null,this.backC=null,this.endsAt=null,this.series=null,this.loadedAt=0}setVisible(t){t!==this.visible&&(this.visible=t,clearInterval(this.clock),t&&(this.clock=setInterval(()=>{this.changed(),this.load()},Js),this.load(),this.changed()))}load(){let t=Date.now();if(this.loading||!this.hass||!this.mat||this.series&&t-this.loadedAt<to){this.series&&(this.loadedAt=t);return}this.loading=!0;let e=this.entity;Or(this.hass,this.roles,t).then(i=>{e===this.entity&&(Ye(i,this.hass,this.roles,Date.now()),this.series=i,this.seriesAt++,this.loadedAt=Date.now(),this.changed())}).catch(i=>console.warn("catmat-card: history",i)).finally(()=>{this.loading=!1})}day(){let t=Date.now(),e=this.roles.temperature,i=e&&this.hass.states[e]?.attributes.unit_of_measurement||this.mat?.unit||"°C";return{from:t-x,to:t,unit:String(i)}}get dayRoles(){return eo.some(t=>this.roles[t])}dispose(){for(let t of this.waiting.values())clearTimeout(t.timer),t.send();this.waiting.clear(),clearInterval(this.clock),clearTimeout(this.enabling),this.visible=!1,this.ops.dispose()}call(t,e,i,s={}){let o=this.roles[i];return o?this.hass.callService(t,e,{entity_id:o,...s}):Promise.reject(new Error("The integration does not offer this yet"))}run(t,e,i,s){z("light"),this.ops.run(t,e,i,s)}later(t,e,i,s){let o=this.waiting.get(t);clearTimeout(o?.timer);let a=()=>{},n=()=>{},l=new Promise((u,p)=>{n=()=>u(void 0),a=()=>{this.waiting.delete(t),s()===e?u(void 0):i().then(u,p)}});this.waiting.set(t,{timer:setTimeout(a,Zs),skip:n,send:a}),this.ops.run(t,e,()=>l,s),o?.skip()}shown(t,e){return this.ops.shown(t,e)}power(t){this.run("power",t,()=>this.call("climate","set_hvac_mode","climate",{hvac_mode:t?"heat":"off"}),()=>this.mat?.power)}targetCall(t){return[()=>this.call("climate","set_temperature","climate",{temperature:H(t,this.mat.unit)}),()=>this.mat?.targetC]}target(t){t===y&&!this.mat?.fast&&(this.backC=null);let e=this.waiting.get("target");e&&(clearTimeout(e.timer),this.waiting.delete("target"));let[i,s]=this.targetCall(t);this.ops.run("target",t,i,s),e?.skip()}stepTarget(t){let e=this.shown("target",this.mat?.targetC??null);if(e===null)return;let i=Math.min(y,Math.max(b,e+t));i!==e&&(i===y&&!this.mat?.fast&&(this.backC=null),this.later("target",i,...this.targetCall(i)))}fast(t){this.run("fast",t,()=>this.call("switch",t?"turn_on":"turn_off","fast"),()=>this.mat?.fast)}sleep(t){this.run("sleep",t,()=>this.call("switch",t?"turn_on":"turn_off","sleep"),()=>this.mat?.sleep)}hours(t){let e=Math.min(xt,Math.max(wt,t));this.later("hours",e,()=>this.call("number","set_value","timer",{value:e}),()=>this.mat?.hours)}schedule(t){this.run("schedule",t,()=>this.call("switch",t?"turn_on":"turn_off","schedule"),()=>this.mat?.schedule.on)}start(t){this.run("start",t,()=>this.call("time","set_value","start",{time:`${t}:00`}),()=>this.mat?.schedule.start)}duration(t){this.later("duration",t,()=>this.call("number","set_value","duration",{value:t}),()=>this.mat?.schedule.hours)}repeat(t){this.run("repeat",t,()=>this.call("select","select_option","repeat",{option:t}),()=>this.mat?.schedule.repeat)}stage(t,e){let i=Math.min(Vt,Math.max(b,e)),s=`stage${t+1}`;this.later(`stage${t}`,i,()=>this.call("number","set_value",s,{value:H(i,this.mat.unit)}),()=>this.mat?.stages[t])}displayUnit(t){this.run("unit",t,()=>this.call("select","select_option","unit",{option:t==="°C"?"celsius":"fahrenheit"}),()=>this.mat?.displayUnit)}refresh(){this.run("refresh",!0,()=>this.call("button","press","refresh"))}};var et=r=>(Math.round(r*10)/10).toString();function qt(r,t){let e=t*(.86+.14*t),i=30-22*e,s=162+20*e;return[i+(s-i)*r,40+70*e]}var Qe=(r,t=!1)=>`M${r.map(([e,i])=>`${et(e)} ${et(i)}`).join("L")}${t?"Z":""}`;function zr(r){let i=[],s=[[.07,.09,180],[.9299999999999999,.09,270],[.9299999999999999,.91,0],[.07,.91,90]];for(let[o,a,n]of s)for(let l=0;l<=6;l++){let u=(n+l*15)*Math.PI/180,[p,d]=qt(o+.07*Math.cos(u),a+.09*Math.sin(u));i.push([p,d+r])}return Qe(i,!0)}function io(){let e=.05555555555555555,i="";for(let s=0;s<=9;s++){let o=[];for(let a=0;a<=42;a++){let n=a/42;o.push(qt(s/9+(s%2?-1:1)*e*Math.cos(2*Math.PI*3.5*n),n))}i+=Qe(o)}return i}function ro(){let r=[],t=[.18,.39,.61,.82];return t.forEach((e,i)=>{let s=i%2===1;for(let n=0;n<=12;n++)r.push(qt(s?.86-n/12*.72:.14+n/12*.72,e));if(i===t.length-1)return;let o=t[i+1],a=s?.14:.86;for(let n=1;n<8;n++){let l=n/8*Math.PI;r.push(qt(a+(s?-1:1)*.055*Math.sin(l),e+(o-e)*(1-Math.cos(l))/2))}}),Qe(r)}var be=zr(0),so=zr(7),Vr=io(),qr=ro(),[Ge,Ze]=qt(1,.2),oo=`M${et(Ge)} ${et(Ze+2)}C${et(Ge+16)} ${et(Ze+4)} 184 8 204 26`,ao="M205 130C205 146 222 150 238 141",no={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"},lo=[["a",1.3,0,4.4,1.5],["g",1.3,5.75,4.4,1.5],["d",1.3,11.5,4.4,1.5],["f",0,1.1,1.5,5],["b",5.5,1.1,1.5,5],["e",0,6.9,1.5,5],["c",5.5,6.9,1.5,5]];function Br(r,t,e,i,s){return M`<g transform=${`translate(${e} ${i}) scale(${s})`}>${r.padStart(t," ").slice(-t).split("").map((o,a)=>{let n=no[o]??"";return M`<g transform=${`translate(${a*10} 0)`}>${lo.map(([l,u,p,d,f])=>M`<rect class=${n.includes(l)?"seg on":"seg"} x=${u} y=${p} width=${d} height=${f} rx=".7"></rect>`)}</g>`})}</g>`}function Fr(r){return M`<path class="cord" d=${r}></path><path class="ribs" d=${r}></path>`}function Wr(r){let{display:t}=r;return h`<svg class="picture" viewBox="0 0 244 156" aria-hidden="true" focusable="false" style=${`--warmth:${r.warmth.toFixed(3)}`}>
    <defs>
      <radialGradient id="pad-halo"><stop class="heat-stop" offset="0" stop-opacity=".75"></stop><stop class="heat-stop" offset=".55" stop-opacity=".3"></stop><stop class="heat-stop" offset="1" stop-opacity="0"></stop></radialGradient>
      <linearGradient id="pad-cover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7acb1"></stop><stop offset="1" stop-color="#c6c9cd"></stop></linearGradient>
      <clipPath id="pad-top"><path d=${be}></path></clipPath>
    </defs>
    <ellipse class="shadow" cx="96" cy="121" rx="96" ry="10"></ellipse>
    <ellipse class="shadow" cx="207" cy="133" rx="24" ry="5"></ellipse>
    <ellipse class="halo" cx="96" cy="84" rx="124" ry="66" fill="url(#pad-halo)"></ellipse>
    <g class="pad">
      <path class="under" d=${so}></path>
      <path fill="url(#pad-cover)" d=${be}></path>
      <g clip-path="url(#pad-top)">
        <path class="seam-light" transform="translate(.9 .5)" d=${Vr}></path>
        <path class="seam" d=${Vr}></path>
        <path class="wash" d=${be}></path>
        <path class="wire-glow" d=${qr}></path>
        <path class="wire" d=${qr}></path>
      </g>
      <path class="binding" d=${be}></path>
    </g>
    <g>${Fr(oo)}${Fr(ao)}<circle class="grommet" cx=${et(Ge)} cy=${et(Ze+2)} r="3.6"></circle></g>
    <g class="controller">
      <path class="relief" d="M199 24h11l2 12h-15ZM197 122h15l-2 12h-11Z"></path>
      <rect class="case" x="184" y="32" width="42" height="94" rx="15"></rect>
      <path class="case-light" d="M186 49V47Q186 34 199 34H211Q224 34 224 47"></path>
      <rect class="screen" x="189" y="39" width="32" height="42" rx="5"></rect>
      <g class=${t?"lit":""}>
        ${Br(t?.temp??"",3,191.5,43,1)}
        ${Br(t?.hours??"",2,196.5,61,1)}
        <circle class="seg-lamp" cx="194" cy="76" r="1.3"></circle>
        <path class="wifi" d="M202 76.5q3-3 6 0M203.7 78q1.3-1.3 2.6 0"></path>
      </g>
      <circle class="key" cx="194.5" cy="90" r="5"></circle>
      <circle class="key" cx="215.5" cy="90" r="5"></circle>
      <rect class="key" x="198" y="95" width="14" height="8" rx="2.5"></rect>
      <rect class="key" x="198" y="106" width="14" height="8" rx="2.5"></rect>
      <rect class="key" x="199.5" y="116.5" width="11" height="7.5" rx="3"></rect>
      <path class="key-mark" d="M205 118v2.4M203.2 119a2.4 2.4 0 1 0 3.6 0"></path>
    </g>
    ${r.warming?M`<g class="ripples">${[54,96,138].map((e,i)=>M`<path style=${`animation-delay:${-i*.8}s`} d=${`M${e} 66c7-7-7-14 0-22s-7-14 0-22`}></path>`)}</g>`:null}
  </svg>`}var jr=m`
  .picture { display: block; width: 100%; height: 100%; overflow: visible; }
  .shadow { fill: #000; opacity: .2; }
  .heat-stop { stop-color: var(--catmat-heat-light); }
  .halo { opacity: var(--warmth); }
  .under { fill: #55504e; }
  .seam { fill: none; stroke: #71767c; stroke-width: 1; opacity: .75; }
  .seam-light { fill: none; stroke: #eef0f2; stroke-width: .9; opacity: .65; }
  .binding { fill: none; stroke: #7d8288; stroke-width: 2; }
  .wash { fill: var(--catmat-heat-light); opacity: calc(var(--warmth) * .3); }
  .wire, .wire-glow { fill: none; stroke: var(--catmat-heat-light); stroke-linecap: round; stroke-linejoin: round; }
  .wire { stroke-width: 1.8; opacity: calc(var(--warmth) * .95); }
  .wire-glow { stroke-width: 7; opacity: calc(var(--warmth) * .3); }
  .cord { fill: none; stroke: #2c2e33; stroke-width: 5; stroke-linecap: round; }
  .ribs { fill: none; stroke: #80848c; stroke-width: 5; stroke-dasharray: .8 2.3; opacity: .85; }
  .grommet, .relief { fill: #1b1c1f; }
  .case { fill: #1a1b1e; stroke: #5a5d63; stroke-width: 1; }
  .case-light { fill: none; stroke: #7a7e85; stroke-width: 1; opacity: .7; }
  .screen { fill: #050806; }
  .seg { fill: #35e07a; opacity: .045; }
  .lit .seg.on { opacity: 1; }
  .seg-lamp { fill: #ff4438; opacity: .1; }
  .wifi { fill: none; stroke: #35e07a; stroke-width: 1.2; stroke-linecap: round; opacity: .1; }
  .lit .seg-lamp, .lit .wifi { opacity: 1; }
  .key { fill: #2b2d31; stroke: #54575e; stroke-width: .8; }
  .key-mark { fill: none; stroke: #c9ccd1; stroke-width: .9; stroke-linecap: round; }
  .ripples path { fill: none; stroke: var(--catmat-heat); stroke-width: 2.6; stroke-linecap: round; opacity: .55; }
  @media (prefers-reduced-motion: no-preference) {
    .ripples path { animation: rise 2.4s ease-in-out infinite; }
    .halo, .wash, .wire, .wire-glow { transition: opacity 600ms var(--lu-ease); }
  }
  @keyframes rise { 0% { transform: translateY(8px); opacity: 0; } 45% { opacity: .65; } 100% { transform: translateY(-10px); opacity: 0; } }
`;var co=[{value:"schedule",label:"Schedule"},{value:"sleep",label:"Sleep"},{value:"bed",label:"Bed"}],Je=["First hour","Step 2","Step 3","Step 4"],uo="M19,13H5V11H19V13Z",ho="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",ti=r=>r.detail.value;function po(r,t){let{ops:e,hass:i}=r,s={on:r.shown("schedule",t.schedule.on),start:r.shown("start",t.schedule.start),hours:r.shown("duration",t.schedule.hours),repeat:r.shown("repeat",t.schedule.repeat)},o=!t.usable;return h`
    <catmat-lu-setting heading="Use the schedule" ?busy=${e.pending("schedule")} error=${e.error("schedule")}>
      <catmat-lu-switch label="Use the schedule" .checked=${tt(s.on)} ?busy=${e.pending("schedule")} ?disabled=${o}
        @lu-change=${a=>r.schedule(a.detail.value)}></catmat-lu-switch>
    </catmat-lu-setting>
    <catmat-lu-setting heading="Starts at" ?busy=${e.pending("start")} error=${e.error("start")}>
      <input type="time" aria-label="Start time" .value=${tt(s.start??"")} ?disabled=${o}
        @change=${a=>{let n=a.target.value;n&&r.start(n)}} />
    </catmat-lu-setting>
    <catmat-lu-stepper label="Runs for" unit="h" .value=${tt(s.hours??8)} min=${wt} max=${xt} ?disabled=${o} error=${e.error("duration")}
      @lu-change=${a=>r.duration(a.detail.value)}></catmat-lu-stepper>
    <catmat-lu-setting heading="Repeat" ?busy=${e.pending("repeat")} error=${e.error("repeat")}>
      <catmat-lu-choice label="Repeat" .options=${[{value:"daily",label:"Every day"},{value:"once",label:"Once"}]} .value=${tt(s.repeat??"")}
        ?disabled=${o} @lu-change=${a=>r.repeat(ti(a))}></catmat-lu-choice>
    </catmat-lu-setting>
    <p class="sentence">${t.reachable?Rr(i,s):"The bed is out of reach, so its schedule cannot be read"}</p>`}function mo(r,t){let e=t.stages.map((s,o)=>r.shown(`stage${o}`,s)),i=s=>s===null?40:25+75*(s-b)/(Vt-b);return h`
    <p class="intro">Sleep starts warm, steps down and turns off after 8 hours.</p>
    <div class="stairs" aria-hidden="true">
      ${e.map((s,o)=>h`<div><span>${s===null?"–":E(s,t.unit)}</span><i style=${`height:${i(s)}%`}></i><small>${o+1}</small></div>`)}
    </div>
    ${e.map((s,o)=>{let a=l=>s!==null&&r.stage(o,s+l),n=!t.usable||s===null;return h`<catmat-lu-setting heading=${Je[o]} ?busy=${r.ops.pending(`stage${o}`)} error=${r.ops.error(`stage${o}`)}>
        <span class="temp-row">
          <catmat-lu-button icon-only icon=${uo} label=${`Lower ${Je[o]}`} ?disabled=${n||s<=b} @click=${()=>a(-1)}></catmat-lu-button>
          <output>${s===null?"–":`${H(s,t.unit)}${t.unit}`}</output>
          <catmat-lu-button icon-only icon=${ho} label=${`Raise ${Je[o]}`} ?disabled=${n||s>=Vt} @click=${()=>a(1)}></catmat-lu-button>
        </span>
      </catmat-lu-setting>`})}`}function fo(r,t){let e=r.shown("unit",t.displayUnit);return h`
    ${r.roles.unit?h`<catmat-lu-setting heading="Its own display" ?busy=${r.ops.pending("unit")} error=${r.ops.error("unit")}>
      <catmat-lu-choice class="units" label="Unit on the bed's display" .options=${[{value:"°F",label:"°F"},{value:"°C",label:"°C"}]} .value=${tt(e??"")}
        ?disabled=${!t.usable} @lu-change=${i=>r.displayUnit(ti(i))}></catmat-lu-choice>
    </catmat-lu-setting>`:c}
    <catmat-lu-setting heading="Connection" detail=${Mr(t.link)}></catmat-lu-setting>
    ${r.roles.powerCut?h`<catmat-lu-setting heading="Last power cut" detail=${Lr(r.hass,t.powerCut,Date.now())}></catmat-lu-setting>`:c}
    ${r.roles.refresh?h`
      <catmat-lu-button class="check" fill icon="mdi:refresh" ?loading=${r.ops.pending("refresh")} @click=${()=>r.refresh()}>Check now</catmat-lu-button>
      ${r.ops.error("refresh")?h`<p class="error" role="alert">${r.ops.error("refresh")}</p>`:c}`:c}`}function Kr(r,t,e,i,s,o){let a=(n,l)=>h`<div class="panel" role="tabpanel" data-tab=${n} ?inert=${i!==n} ?data-off=${i!==n}>${e?l():c}</div>`;return h`<catmat-lu-sheet engine="native" .history=${!1} .open=${e} heading="Bed settings"
    @lu-close=${n=>{n.stopPropagation(),o()}}>
    <div class="settings">
      <catmat-lu-choice as="tab" label="Settings" .options=${co} .value=${i} @lu-change=${n=>{n.stopPropagation(),s(ti(n))}}></catmat-lu-choice>
      <div class="panels">
        ${a("schedule",()=>po(r,t))}
        ${a("sleep",()=>mo(r,t))}
        ${a("bed",()=>fo(r,t))}
      </div>
    </div>
  </catmat-lu-sheet>`}var Xr=m`
  .units { min-width: 112px; }
  .settings { display: grid; gap: var(--lu-space-4); color: var(--lu-ink); font-family: var(--lu-font); }
  .panels { display: grid; }
  .panel { grid-area: 1 / 1; display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
  .panel[data-off] { visibility: hidden; }
  input[type="time"] { min-height: var(--lu-target); box-sizing: border-box; padding: 0 var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-control); background: var(--lu-tile); color: var(--lu-ink); font: inherit; font-size: var(--lu-type-body); color-scheme: light dark; }
  .sentence, .intro { margin: 0; font-size: var(--lu-type-label); line-height: 1.45; color: var(--lu-ink-2); }
  .sentence { color: var(--lu-ink); }
  .stairs { display: grid; grid-template-columns: repeat(4, 1fr); align-items: end; gap: var(--lu-space-2); height: 128px; font-variant-numeric: tabular-nums; font-size: var(--lu-type-label); }
  .stairs div { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 2px; height: 100%; min-width: 0; }
  .stairs i { width: 100%; max-height: calc(100% - 3.2em); border-radius: var(--lu-radius-control) var(--lu-radius-control) 0 0; background: color-mix(in srgb, var(--catmat-heat) 45%, transparent); border-top: 3px solid var(--catmat-heat); box-sizing: border-box; }
  .stairs small { font-size: var(--lu-type-caption); color: var(--lu-ink-2); }
  .temp-row { display: inline-flex; align-items: center; justify-content: flex-end; gap: var(--lu-space-2); }
  output { min-width: 3.6em; text-align: center; font-variant-numeric: tabular-nums; font-weight: 600; }
  .check { align-self: stretch; }
  .error { margin: 0; font-size: var(--lu-type-label); }
`;var Yr=18;function go(r){return!r.reachable||!r.power||r.measuredC===null?0:Math.min(1,Math.max(.08,(r.measuredC-Yr)/(y-Yr)))}var ve=class extends w{constructor(){super();this.ctl=new ge;this.stopWatching=[];this.config=void 0,this.open=!1,this.tab="schedule"}static{this.properties={config:{state:!0},open:{state:!0},tab:{state:!0}}}static getConfigElement(){return document.createElement("catmat-card-editor")}static getStubConfig(e){return{entity:Object.values(e.entities??{}).find(s=>s?.platform==="catmat"&&s.entity_id.startsWith("climate."))?.entity_id??""}}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config={...e},this.sync()}set hass(e){this.latest=e,this.sync()}get hass(){return this.latest}sync(){this.latest&&this.config?.entity&&this.ctl.update(this.latest,this.config.entity)}getCardSize(){return 12}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this.stopWatching=[this.ctl.subscribe(()=>this.requestUpdate()),Ue(this,e=>this.ctl.setVisible(e))],this.sync()}disconnectedCallback(){super.disconnectedCallback();for(let e of this.stopWatching)e();this.stopWatching=[],this.open=!1,this.ctl.dispose()}art(e,i){let s=this.config?.image,o=go(e);if(s?.startsWith("data:image/webp;base64,"))return h`<span class="glow" style=${`opacity:${o}`}></span><img class=${this.config.image_fit==="cover"?"cover":"contain"} src=${s} alt="" draggable="false" />`;let a=e.displayUnit??e.unit;return Wr({warmth:o,warming:i&&e.reachable&&e.link!=="reconnecting"&&pe(e),display:e.reachable&&e.power?{temp:e.measuredC===null?"":String(H(e.measuredC,a)),hours:e.hours===null?"":String(e.hours)}:null})}toggle(e,i,s,o,a){let n=this.ctl.shown(e,a[e]);if(n===null)return c;let l=this.ctl.ops.pending(e);return h`<button type="button" class="tile" aria-pressed=${String(n)} aria-busy=${String(l)} ?disabled=${!a.usable} @click=${()=>this.ctl[e](!n)}>
      <span class="tile-icon">${l?h`<span class="spin" aria-hidden="true"></span>`:g(i)}</span>
      <span class="tile-text"><span class="tile-title">${s}</span><span class="tile-line">${o}</span></span>
    </button>`}controls(e,i){let{ctl:s}=this,{ops:o}=s,a=s.shown("power",e.power),n=s.shown("hours",e.hours),l={on:s.shown("schedule",e.schedule.on),start:s.shown("start",e.schedule.start),hours:s.shown("duration",e.schedule.hours),repeat:s.shown("repeat",e.schedule.repeat)},u=s.backC,p=u===null?`${E(y,e.unit)} for a quick warm up`:`${E(y,e.unit)}, then back to ${E(u,e.unit)}`,d=o.error("fast")||o.error("sleep");return h`
      ${e.reachable?h`<div class="main">
        <catmat-lu-button fill kind=${a||Pr(l,i)?"secondary":"primary"} icon=${a?"mdi:power":"mdi:fire"}
          ?loading=${o.pending("power")} ?disabled=${!e.usable} @click=${()=>s.power(!a)}>${a?"Turn off":"Warm the bed"}</catmat-lu-button>
        ${o.error("power")?h`<p class="error" role="alert">${o.error("power")}</p>`:c}
      </div>`:c}
      ${e.fast!==null||e.sleep!==null?h`<div class="toggles">
        ${this.toggle("fast","mdi:lightning-bolt","Fast heat",p,e)}
        ${this.toggle("sleep","mdi:weather-night","Sleep","Cooler in steps, 8 hours",e)}
      </div>`:c}
      ${d?h`<p class="error" role="alert">${d}</p>`:c}
      ${!s.roles.timer||!e.reachable||n===null?c:h`<catmat-lu-stepper
        label=${a&&e.endsAt!==null?`Off at ${N(s.hass,e.endsAt)}`:"Runs for"} unit="h"
        decrease-label="One hour less," increase-label="One hour more,"
        .value=${tt(n)} min=${wt} max=${xt} ?disabled=${!e.usable} error=${o.error("hours")}
        @lu-change=${f=>s.hours(f.detail.value)}></catmat-lu-stepper>`}
      ${s.roles.schedule?h`<button type="button" class="row" @click=${()=>this.show("schedule")}>
        ${g("mdi:calendar-clock")}<span>${e.reachable?Hr(s.hass,l):"Schedule"}</span>${g("mdi:chevron-right")}
      </button>`:c}`}notice(e){let i=e.link==="no_controls";return!i&&!(e.link==="enabling"&&this.ctl.slowStart)?c:h`<div class="notice" role="status">
      <p>${i?"Home Assistant can't reach the bed over Bluetooth, so the buttons don't work yet":"Still getting the buttons ready"}</p>
      ${this.ctl.roles.refresh?h`<catmat-lu-button icon="mdi:refresh" ?loading=${this.ctl.ops.pending("refresh")} @click=${()=>this.ctl.refresh()}>Try again</catmat-lu-button>`:c}
      ${this.ctl.ops.error("refresh")?h`<p class="error" role="alert">${this.ctl.ops.error("refresh")}</p>`:c}
    </div>`}show(e){this.tab=e,this.open=!0}render(){let{config:e,ctl:i}=this,s=i.mat;if(!e||!this.latest)return c;let o=this.latest.states[e.entity];if(!s||!o)return h`<ha-card><catmat-lu-root mode="card"><p class="empty">Pick the bed in this card's settings.</p></catmat-lu-root></ha-card>`;let a=Date.now(),n=Er(i.hass,s,a,i.backC),l=e.name||String(o.attributes.friendly_name??"Cat bed"),u=i.shown("power",s.power),p=!s.reachable;return h`<ha-card><catmat-lu-root mode="card">
      <div class="wrap" data-link=${s.link}>
        <div class="layout">
          <header>
            <span class="name">${l}</span>
            <catmat-lu-button kind="quiet" icon-only icon="mdi:cog" label="Bed settings" @click=${()=>this.show(this.tab)}></catmat-lu-button>
          </header>
          <catmat-dial class="dial"
            .value=${p?null:i.shown("target",s.targetC)} .measured=${s.measuredC} .unit=${s.unit} .on=${!p&&u}
            .disabled=${!s.usable} .pending=${i.ops.pending("target")} .error=${i.ops.error("target")} .art=${this.art(s,u)}
            @catmat-set=${d=>i.target(d.detail.value)}
            @catmat-step=${d=>i.stepTarget(d.detail.by)}></catmat-dial>
          <div class="words">
            <h2 aria-live="polite">${n.headline}</h2>
            <p class="line">${n.line}</p>
            ${this.notice(s)}
          </div>
          <div class="controls">${this.controls(s,a)}</div>
          ${i.dayRoles?h`<catmat-day class="day" .hass=${i.hass} .series=${i.series} .revision=${i.seriesAt} .unit=${s.unit} .sensorUnit=${i.day().unit} .now=${a}></catmat-day>`:c}
        </div>
      </div>
      ${Kr(i,s,this.open,this.tab,d=>this.tab=d,()=>this.open=!1)}
    </catmat-lu-root></ha-card>`}static{this.styles=[Xr,m`
      :host { display: block; --catmat-heat-light: var(--state-climate-heat-color, #ff8100); --catmat-heat: color-mix(in srgb, var(--catmat-heat-light) 76%, var(--primary-text-color)); --catmat-quiet: color-mix(in srgb, var(--primary-text-color) 52%, transparent); }
      ha-card { display: block; height: 100%; overflow: hidden; }
      .wrap { container: catmat / inline-size; }
      .layout { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "head" "dial" "words" "controls" "day"; gap: var(--lu-space-3); padding: var(--lu-space-2) var(--lu-space-4) var(--lu-space-4); }
      header { grid-area: head; display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-2); min-height: var(--lu-target); margin-bottom: calc(-1 * var(--lu-space-2)); }
      .name { min-width: 0; overflow-wrap: anywhere; font-size: var(--lu-type-label); line-height: 1.4; color: var(--lu-ink-2); }
      header catmat-lu-button { flex: none; margin-right: calc(-1 * var(--lu-space-2)); }
      .dial { grid-area: dial; }
      .words { grid-area: words; text-align: center; min-width: 0; }
      h2 { margin: 0; font-size: var(--lu-type-title); font-weight: 650; line-height: 1.2; letter-spacing: -0.01em; overflow-wrap: anywhere; }
      .line { margin: var(--lu-space-1) 0 0; min-height: 1.45em; font-size: var(--lu-type-body); line-height: 1.45; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; text-wrap: balance; }
      .notice { display: grid; justify-items: center; gap: var(--lu-space-2); margin-top: var(--lu-space-3); padding: var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); background: var(--lu-tile); }
      .notice p { margin: 0; font-size: var(--lu-type-label); line-height: 1.45; }
      .controls { grid-area: controls; display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
      catmat-lu-button[fill] { width: 100%; }
      .toggles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-2); }
      .tile { display: flex; flex-direction: column; align-items: flex-start; gap: var(--lu-space-2); min-height: var(--lu-row); padding: var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); background: var(--lu-tile); color: var(--lu-ink); font: inherit; text-align: start; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .tile[aria-pressed="true"] { border-color: var(--catmat-heat); box-shadow: inset 0 0 0 1px var(--catmat-heat); background: color-mix(in srgb, var(--catmat-heat-light) 16%, var(--lu-tile)); }
      .tile:active:not(:disabled) { scale: var(--lu-scale-pressed); }
      .tile:disabled { cursor: not-allowed; opacity: var(--lu-material-disabled-opacity); }
      .tile-icon { display: grid; place-items: center; width: 24px; height: 24px; --mdc-icon-size: 24px; }
      .tile[aria-pressed="true"] .tile-icon { color: var(--catmat-heat); }
      .tile-icon svg, .row svg { width: 24px; height: 24px; fill: currentColor; }
      .tile-text { display: grid; gap: 2px; min-width: 0; max-width: 100%; }
      .tile-title { font-size: var(--lu-type-body); font-weight: 600; line-height: 1.25; }
      .tile-line { font-size: var(--lu-type-label); line-height: 1.35; color: var(--lu-ink-2); overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
      .tile[aria-pressed="true"] .tile-line { color: var(--lu-ink); }
      .spin { width: 18px; height: 18px; box-sizing: border-box; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; }
      .row { display: flex; align-items: center; gap: var(--lu-space-3); min-height: var(--lu-target); padding: var(--lu-space-2) var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-control); background: var(--lu-tile); color: var(--lu-ink); font: inherit; font-size: var(--lu-type-label); line-height: 1.35; text-align: start; cursor: pointer; --mdc-icon-size: 24px; }
      .row span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
      .row > * { flex: none; }
      .row > span { flex: 1 1 auto; }
      .row:active { background: var(--lu-material-press-wash); }
      :is(.tile, .row):focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
      .day { grid-area: day; }
      .error { display: block; margin: 0; font-size: var(--lu-type-label); line-height: 1.4; color: var(--lu-ink); }
      .empty { margin: 0; padding: var(--lu-space-5); }
      /* Values that are only remembered are dimmed; a bed that cannot be reached is greyed. */
      /* Dimming never touches words or the arc: they still have to be read. */
      [data-link="reconnecting"] .dial { filter: saturate(0.5); --catmat-art-dim: 0.6; }
      [data-link="reconnecting"] .words h2 { color: var(--lu-ink-2); }
      :is([data-link="no_power"], [data-link="no_wifi"], [data-link="offline"]) .dial { filter: grayscale(1); --catmat-art-dim: 0.6; }
      @container catmat (min-width: 560px) {
        .layout { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "head head" "dial words" "dial controls" "day day"; grid-template-rows: auto auto 1fr auto; column-gap: var(--lu-space-5); }
        .dial { align-self: center; }
        .words { text-align: start; }
        .notice { justify-items: start; }
      }
      @container catmat (min-width: 980px) {
        .layout { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "head head head" "dial words controls" "dial day controls"; grid-template-rows: auto auto 1fr; column-gap: var(--lu-space-6); }
        .words { align-self: start; }
        /* The strip takes the height the column has left, so there is no hole in the middle. */
        .day { align-self: stretch; --catmat-strip-grow: 1; --catmat-strip-max: 150px; }
      }
      @media (hover: hover) and (pointer: fine) { :is(.tile, .row):hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); } }
      @media (prefers-reduced-motion: no-preference) {
        .spin { animation: turn 0.9s linear infinite; }
      }
      @keyframes turn { to { rotate: 1turn; } }
      @media (forced-colors: active) { .tile[aria-pressed="true"] { border: 3px solid Highlight; } }
    `]}};var bo=8e3,$t=15*6e4,vo={warm:"warm",off:"off",no_power:"no power",no_wifi:"no Wi-Fi",offline:"not connected"},yo=r=>r===null?55:30+70*Math.min(1,Math.max(0,(r-b)/(y-b))),ye=class extends w{constructor(){super();this.list=[];this.at=null;this.drag=null;this.x=0;this.frame=0;this.down=e=>{!e.isPrimary||e.button!==0||!this.series||(this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,held:!1},e.pointerType!=="touch"&&(this.hold(e),this.showAt(e.clientX)))};this.move=e=>{let i=this.drag;if(i?.id===e.pointerId){if(!i.held){let s=Math.abs(e.clientX-i.x),o=Math.abs(e.clientY-i.y);if(o>8&&o>=s&&(this.drag=null),s<=8||s<=o)return;this.hold(e)}this.x=e.clientX,this.frame||=requestAnimationFrame(()=>{this.frame=0,this.showAt(this.x)})}};this.up=e=>{this.drag?.id===e.pointerId&&(cancelAnimationFrame(this.frame),this.frame=0,this.showAt(e.clientX),this.drag=null,this.returnLater())};this.cancel=e=>{this.drag?.id===e.pointerId&&(cancelAnimationFrame(this.frame),this.frame=0,this.drag=null,this.returnLater())};this.key=e=>{if(!this.series)return;let i=this.at??this.now,s={ArrowLeft:i-$t,ArrowDown:i-$t,ArrowRight:i+$t,ArrowUp:i+$t,PageDown:i-4*$t,PageUp:i+4*$t,Home:this.now-x,End:this.now,Escape:this.now}[e.key];s!==void 0&&(e.preventDefault(),this.show(s>=this.now?null:s),this.returnLater())};this.series=null,this.revision=0,this.hass=void 0,this.unit="°C",this.sensorUnit="°C",this.now=0}static{this.properties={series:{attribute:!1},revision:{attribute:!1},hass:{attribute:!1},unit:{attribute:!1},sensorUnit:{attribute:!1},now:{attribute:!1}}}willUpdate(e){!e.has("series")&&!e.has("revision")&&!e.has("now")&&!e.has("sensorUnit")||(this.list=this.series?Nr(this.series,this.now-x,this.now,this.sensorUnit):[])}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.back),cancelAnimationFrame(this.frame),this.frame=0,this.drag=null,this.at=null}momentText(e){if(!this.series||!this.hass)return"";let i=e??this.now,s=fe(this.list,i),o=e===null?"Now":N(this.hass,e);if(!s)return`${o}, no record`;let a=s.kind==="warm"&&s.tempC!==null?E(s.tempC,this.unit):vo[s.kind];return`${o}, ${a}`}paint(){let e=this.renderRoot,i=this.momentText(this.at),o=((this.at??this.now)-(this.now-x))/x*100,a=e.querySelector(".cursor");a.style.left=`${o}%`,a.hidden=!this.series||this.at===null,e.querySelector(".told span").textContent=i;let n=e.querySelector(".track");n.setAttribute("aria-valuenow",String(Math.round(o/100*1440))),n.setAttribute("aria-valuetext",i||"Loading")}show(e){let i=fe(this.list,this.at??this.now)?.kind;this.at=e===null?null:Math.min(this.now,Math.max(this.now-x,e)),fe(this.list,this.at??this.now)?.kind!==i&&this.drag&&z("light"),this.paint()}showAt(e){let i=this.renderRoot.querySelector(".track").getBoundingClientRect();this.show(this.now-x+(e-i.left)/i.width*x)}returnLater(){clearTimeout(this.back),this.back=setTimeout(()=>this.show(null),bo)}hold(e){this.drag.held=!0,e.currentTarget.setPointerCapture(e.pointerId),clearTimeout(this.back)}updated(){this.paint()}ticks(){if(!this.hass)return c;let e=this.now-x,i=new Date(e);i.setMinutes(0,0,0),i.setHours(Math.floor(i.getHours()/6)*6);let s=[];for(let o=0;o<=5;o++){let a=new Date(i);a.setHours(i.getHours()+o*6);let n=(a.getTime()-e)/x*100;n>=9&&n<=91&&s.push(h`<span style=${`left:${n}%`}>${N(this.hass,a.getTime())}</span>`)}return s}shape(){let e=this.now-x,i=a=>Math.round((a-e)/x*1e4)/10,s="",o="";for(let a of this.list){if(a.kind!=="warm")continue;let n=Math.round(100-yo(a.tempC)),l=i(a.from),u=Math.max(l+2,i(a.to));s+=`M${l} 100V${n}H${u}V100Z`,o+=`M${l} ${n}H${u}`}return M`<path class="fill" d=${s}></path><path class="edge" d=${o}></path>`}render(){let e=this.now-x,i=Dr(this.list);return h`
      <div class="head"><span class="title">Last 24 hours</span><span class="sum">${this.series?i<6e4?"Not warm":`${xr(i)} warm`:""}</span></div>
      <div class="track" role="slider" tabindex="0" aria-label="Last 24 hours" aria-valuemin="0" aria-valuemax="1440"
        @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.cancel} @keydown=${this.key}>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${this.shape()}</svg>
        ${this.list.filter(s=>s.kind!=="warm"&&s.kind!=="off").map(s=>h`<i class="gap" style=${`left:${(s.from-e)/x*100}%;width:${(s.to-s.from)/x*100}%`}></i>`)}
        <i class="cursor"></i>
      </div>
      <div class="ticks" aria-hidden="true">${this.ticks()}</div>
      <p class="told"><span></span></p>`}static{this.styles=m`
    :host { display: flex; flex-direction: column; min-width: 0; }
    .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 var(--lu-space-3); margin-bottom: var(--lu-space-2); font-size: var(--lu-type-label); line-height: 1.4; }
    .title { color: var(--lu-ink-2); }
    .sum { font-weight: 600; font-variant-numeric: tabular-nums; }
    .track { position: relative; flex: var(--catmat-strip-grow, 0) 0 56px; max-height: var(--catmat-strip-max, none); border-radius: var(--lu-radius-control); background: var(--lu-tile); overflow: hidden; touch-action: pan-y; cursor: crosshair; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
    .track:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
    svg { display: block; width: 100%; height: 100%; }
    .fill { fill: var(--catmat-heat); opacity: 0.45; }
    .edge { fill: none; stroke: var(--catmat-heat); stroke-width: 3; vector-effect: non-scaling-stroke; }
    .gap { position: absolute; top: 0; bottom: 0; min-width: 3px; background: repeating-linear-gradient(135deg, var(--lu-track-readable) 0 2px, transparent 2px 6px); border-inline: 1px solid var(--lu-track-readable); }
    .cursor { position: absolute; top: 0; bottom: 0; width: 2px; translate: -1px 0; background: var(--lu-ink); }
    .cursor[hidden] { display: none; }
    .ticks { position: relative; height: 1.5em; font-size: var(--lu-type-caption); line-height: 1.5; color: var(--lu-ink-2); }
    .ticks span { position: absolute; translate: -50% 0; white-space: nowrap; }
    .told { min-height: 1.4em; margin: 2px 0 0; font-size: var(--lu-type-label); line-height: 1.4; font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .track { border: 1px solid CanvasText; } .edge { stroke: Highlight; } }
  `}};var dt=300,Bt=262,pt=150,St=144,U=132,Ft=159,D=222,ii=D/(y-b),_e=r=>(Math.min(y,Math.max(b,r))-b)*ii,Gr=r=>{let t=(r+Ft)*Math.PI/180;return`${pt+U*Math.cos(t)} ${St+U*Math.sin(t)}`},kt=`M${Gr(0)} A${U} ${U} 0 1 1 ${Gr(D)}`,_o=350,wo=100,ei=8,xo="M19,13H5V11H19V13Z",$o="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",we=class extends w{constructor(){super();this.drag=null;this.waiting=null;this.frame=0;this.repeated=!1;this.down=e=>{if(this.disabled||this.value===null||this.drag||!e.isPrimary||e.button!==0)return;let i=e.target;if(i.matches(".grip, .hit")){if(e.pointerType==="touch"&&i.matches(".hit")){this.waiting={id:e.pointerId,x:e.clientX,y:e.clientY};return}e.preventDefault(),this.take(e,i.classList.contains("grip"))}};this.move=e=>{let i=this.waiting;if(i?.id===e.pointerId){let n=Math.abs(e.clientX-i.x),l=Math.abs(e.clientY-i.y);if(n<=ei&&l<=ei)return;this.waiting=null,n>l&&this.take(e,!1);return}let s=this.drag;if(!s||s.id!==e.pointerId||Math.hypot(e.clientX-s.x,e.clientY-s.y)<s.radius*.4)return;let o=(this.bearing(e,s)-s.offset+360)%360,a=s.degrees;s.degrees=o<=D?o:a>D/2?D:0,this.frame||=requestAnimationFrame(this.paintDrag)};this.paintDrag=()=>{this.frame=0;let e=this.drag;if(!e)return;let i=this.shownC;this.paint(e.degrees);let s=performance.now();this.shownC!==i&&s-e.lastTick>=60&&(z("light"),e.lastTick=s)};this.up=e=>{let i=this.waiting;if(i?.id===e.pointerId){if(this.waiting=null,Math.hypot(e.clientX-i.x,e.clientY-i.y)>=ei)return;this.take(e,!1)}let s=this.drag;if(s?.id!==e.pointerId)return;let o=b+Math.round(s.degrees/ii),a=o!==this.value;a&&s.lastTick===-1/0&&z("light"),this.release(),this.paint(_e(a?o:this.value??b)),a&&this.dispatchEvent(new CustomEvent("catmat-set",{detail:{value:o}}))};this.lost=e=>{e.target===e.currentTarget&&this.cancel(e)};this.cancel=e=>{e.pointerId===this.waiting?.id&&(this.waiting=null),e.pointerId===this.drag?.id&&(this.release(),this.paint())};this.stopHold=()=>{clearTimeout(this.holdDelay),clearInterval(this.holdRepeat)};this.key=e=>{if(this.disabled||this.value===null||this.drag)return;let i={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5,Home:b-this.value,End:y-this.value}[e.key];i!==void 0&&(e.preventDefault(),this.step(Math.min(y-this.value,Math.max(b-this.value,i))))};this.shownC=null;this.value=null,this.measured=null,this.unit="°C",this.on=!1,this.disabled=!1,this.pending=!1,this.error="",this.art=c}static{this.properties={value:{attribute:!1},measured:{attribute:!1},unit:{attribute:!1},on:{type:Boolean,reflect:!0},disabled:{type:Boolean,reflect:!0},pending:{type:Boolean},error:{attribute:!1},art:{attribute:!1}}}bearing(e,i){return(Math.atan2(e.clientY-i.y,e.clientX-i.x)*180/Math.PI-Ft+360)%360}take(e,i){if(this.value===null)return;let s=e.currentTarget,o=s.querySelector("svg").getBoundingClientRect(),a=o.width/dt,n=this.drag={id:e.pointerId,x:o.left+pt*a,y:o.top+St*a,radius:U*a,offset:0,degrees:_e(this.value),lastTick:-1/0};s.setPointerCapture(e.pointerId),this.toggleAttribute("dragging",!0),i?n.offset=this.bearing(e,n)-n.degrees:this.move(e)}release(){cancelAnimationFrame(this.frame),this.frame=0,this.drag=null,this.waiting=null,this.toggleAttribute("dragging",!1)}step(e){if(this.disabled||this.value===null)return;let i=this.value+e;if(i<b||i>y)return this.stopHold();z("light"),this.dispatchEvent(new CustomEvent("catmat-step",{detail:{by:e}}))}startHold(e,i){!i.isPrimary||i.button!==0||this.disabled||(this.stopHold(),this.repeated=!1,this.holdDelay=setTimeout(()=>{this.repeated=!0,this.step(e),this.holdRepeat=setInterval(()=>this.step(e),wo)},_o))}paint(e=_e(this.value??b)){let i=this.renderRoot,s=this.value!==null,o=s?b+Math.round(e/ii):null;this.shownC=o;let a=o===null?"–":String(H(o,this.unit));i.querySelector(".digits").textContent=a;let n=i.querySelector(".grip");n.setAttribute("aria-valuenow",o===null?"":a),n.setAttribute("aria-valuetext",o===null?"unknown":`${a} ${this.unit}`);for(let p of i.querySelectorAll(".rotor"))p.style.transform=`rotate(${e+Ft}deg)`;let l=this.on&&this.measured!==null&&s?_e(this.measured):null,u=(p,d,f)=>{let $=i.querySelectorAll(p);for(let _ of $)_.style.strokeDasharray=`${Math.max(0,f-d)} ${D*2}`,_.style.strokeDashoffset=String(-d),_.style.visibility=s&&f-d>.5?"visible":"hidden"};l===null?(u(".done",0,0),u(".ahead",0,0),u(".quiet",0,e)):(u(".quiet",0,0),u(".done",0,Math.min(l,e)),u(".ahead",Math.min(l,e),Math.max(l,e)))}willUpdate(e){this.drag&&(this.disabled||this.value===null||e.has("unit"))&&this.release(),this.disabled&&this.stopHold()}updated(){this.paint(this.drag?.degrees)}disconnectedCallback(){this.release(),this.stopHold(),super.disconnectedCallback()}render(){let e=this.unit;return h`<div class="dial">
      <div class="gauge" @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.cancel} @lostpointercapture=${this.lost}>
        <svg viewBox="0 0 ${dt} ${Bt}" aria-hidden="true" focusable="false">
          <path class="track" d=${kt}></path>
          <path class="arc quiet" d=${kt} pathLength=${D}></path>
          <path class="arc ahead" d=${kt} pathLength=${D}></path>
          <path class="arc ahead inner" d=${kt} pathLength=${D}></path>
          <path class="arc done" d=${kt} pathLength=${D}></path>
          ${this.value===null?c:M`<g class="rotor"><circle class="halo" cx=${pt+U} cy=${St} r="24"></circle><circle class="thumb" cx=${pt+U} cy=${St} r="13"></circle></g>`}
          <path class="hit" d=${kt}></path>
        </svg>
        <div class="art">${this.art}</div>
        <div class="orbit rotor"><div class="grip" role="slider" tabindex=${this.disabled||this.value===null?-1:0} aria-label="Target temperature"
          aria-valuemin=${H(b,e)} aria-valuemax=${H(y,e)} aria-disabled=${String(this.disabled)}
          ?hidden=${this.value===null} @keydown=${this.key}></div></div>
        <div class="readout" aria-hidden="true">
          <div class="number"><span class="digits"></span>${this.value===null?c:h`<span class="unit">${e}</span>`}</div>
          <span class="caption">Target${this.pending?h`<span class="sending"></span>`:c}</span>
        </div>
        ${[-1,1].map(i=>this.stepButton(i))}
      </div>
      ${this.error?h`<p class="error" role="alert">${this.error}</p>`:c}
    </div>`}stepButton(e){let i=e<0,s=this.value===null||this.value===(i?b:y);return h`<button type="button" class=${i?"step minus":"step plus"} aria-label=${i?"Lower temperature":"Raise temperature"}
      ?disabled=${this.disabled||s} @click=${()=>{this.repeated||this.step(e),this.repeated=!1}}
      @pointerdown=${o=>this.startHold(e,o)} @pointerup=${this.stopHold} @pointercancel=${this.stopHold}
      @pointerleave=${this.stopHold} @blur=${this.stopHold} @contextmenu=${o=>o.preventDefault()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${i?xo:$o}></path></svg></button>`}static{this.styles=[jr,m`
      :host { display: block; min-width: 0; }
      .dial { margin-inline: auto; width: min(100%, var(--catmat-dial, 340px)); container-type: inline-size; }
      /* Not on the arc itself: Chrome ignores touch-action on an SVG path. Vertical swipes scroll, sideways ones are ours. */
      .gauge { position: relative; aspect-ratio: ${dt} / ${Bt}; touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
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
      .rotor { transform-origin: 50% ${St/Bt*100}%; pointer-events: none; }
      .thumb { fill: var(--lu-canvas); stroke: var(--catmat-heat); stroke-width: 5; }
      :host(:not([on])) .thumb { stroke: var(--catmat-quiet); }
      .halo { fill: var(--catmat-heat); opacity: 0; }
      :host([dragging]) .halo { opacity: 0.22; }
      .art { position: absolute; left: 14%; right: 14%; top: 11%; height: 53%; pointer-events: none; opacity: var(--catmat-art-dim, 1); }
      .glow { position: absolute; inset: -6% -4%; border-radius: 50%; background: radial-gradient(closest-side, var(--catmat-heat-light), transparent); }
      .art img { position: relative; display: block; width: 100%; height: 100%; object-fit: contain; }
      .art img.cover { object-fit: cover; border-radius: var(--lu-radius-tile); }
      /* A point at the dial's centre: rotating a whole overlay box would widen the card's scroll area. */
      .orbit { position: absolute; left: ${pt/dt*100}%; top: ${St/Bt*100}%; width: 0; height: 0; transform-origin: 0 0; }
      .grip { position: absolute; left: ${U/dt*100}cqi; top: 0; width: 56px; height: 56px; translate: -50% -50%; border-radius: 50%; touch-action: none; cursor: grab; pointer-events: auto; }
      .grip:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: -6px; }
      :host([disabled]) :is(.hit, .grip) { pointer-events: none; }
      :host([dragging]) .gauge { cursor: grabbing; }
      .readout { position: absolute; left: 0; right: 0; top: 63%; text-align: center; pointer-events: none; }
      .number { display: flex; justify-content: center; align-items: flex-start; font-size: 17cqi; font-weight: 600; line-height: 1.05; font-variant-numeric: tabular-nums; }
      .unit { font-size: 0.42em; margin: 0.24em 0 0 0.18em; font-weight: 500; }
      :host(:not([on])) .number { color: var(--lu-ink-2); }
      :host([dragging]) .number { color: var(--catmat-heat); }
      .caption { display: inline-flex; align-items: center; justify-content: center; position: relative; font-size: var(--lu-type-label); line-height: 1.3; color: var(--lu-ink-2); }
      .sending { position: absolute; left: calc(100% + 6px); width: 12px; height: 12px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: appear 0s 400ms both; }
      .step { position: absolute; top: ${232/Bt*100}%; translate: -50% -50%; display: grid; place-items: center; width: var(--lu-target); height: var(--lu-target); padding: 0; border: 1px solid var(--lu-edge-raised); border-radius: 50%; color: var(--lu-ink); background: var(--lu-glass-raised); box-shadow: var(--lu-highlight-rest); cursor: pointer; touch-action: manipulation; }
      .step svg { width: 24px; height: 24px; fill: currentColor; }
      .minus { left: ${(pt+U*Math.cos(Ft*Math.PI/180))/dt*100+1}%; }
      .plus { left: ${(pt-U*Math.cos(Ft*Math.PI/180))/dt*100-1}%; }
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
        .number, .halo { transition: color 120ms ease, opacity 140ms ease, scale 180ms var(--lu-ease); }
        :host([dragging]) .number { scale: 1.07; }
      }
      @keyframes spin { to { rotate: 1turn; } }
      @media (forced-colors: active) { .step { border-color: ButtonText; } .done, .ahead, .quiet { stroke: Highlight; } }
    `]}};var ko=512,So=80*1024,To=4096,Co=8,Ao=(r,t)=>new Promise(e=>r.toBlob(e,"image/webp",t)),Eo=r=>new Promise((t,e)=>{let i=new FileReader;i.onload=()=>t(String(i.result)),i.onerror=()=>e(i.error),i.readAsDataURL(r)}),Mo=r=>new Promise((t,e)=>{let i=URL.createObjectURL(r),s=new Image;s.onload=()=>{URL.revokeObjectURL(i),t(s)},s.onerror=()=>{URL.revokeObjectURL(i),e(new Error("That file is not a picture this browser can read."))},s.src=i});async function Lo(r){let t=await Mo(r),e=t.naturalWidth,i=t.naturalHeight;if(!e||!i)throw new Error("That picture is empty.");let s=Math.min(1,To/Math.max(e,i)),o=Math.max(1,Math.round(e*s)),a=Math.max(1,Math.round(i*s)),n=document.createElement("canvas");n.width=o,n.height=a;let l=n.getContext("2d",{willReadFrequently:!0});if(!l)throw new Error("This browser cannot process pictures.");l.drawImage(t,0,0,o,a);let{data:u}=l.getImageData(0,0,o,a),p=o,d=a,f=-1,$=-1;for(let L=0;L<a;L++){let V=L*o*4;for(let A=0;A<o;A++)u[V+A*4+3]>Co&&(A<p&&(p=A),A>f&&(f=A),L<d&&(d=L),$=L)}if(f<0)throw new Error("That picture is fully transparent.");let _=f-p+1,mt=$-d+1,ft=Math.min(1,ko/Math.max(_,mt)),R=Math.max(1,Math.round(_*ft)),it=Math.max(1,Math.round(mt*ft));for(let L=0;L<6;L++){let V=document.createElement("canvas");V.width=R,V.height=it;let A=V.getContext("2d");if(!A)throw new Error("This browser cannot process pictures.");A.imageSmoothingQuality="high",A.drawImage(n,p,d,_,mt,0,0,R,it);for(let q of[.85,.7,.55,.4,.3]){let I=await Ao(V,q);if(!I||I.type!=="image/webp")throw new Error("This browser cannot save WebP pictures.");if(I.size<=So)return Eo(I)}R=Math.max(1,Math.round(R*.8)),it=Math.max(1,Math.round(it*.8))}throw new Error("Could not make that picture small enough. Try a simpler one.")}var xe=class extends w{constructor(){super();this._schema=[{name:"entity",required:!0,selector:{entity:{domain:"climate",integration:"catmat"}}},{name:"name",selector:{text:{}}}];this._label=e=>e.name==="entity"?"Bed":"Name";this._changed=e=>{e.stopPropagation(),this._emit({...this._config,...e.detail.value})};this._pick=async e=>{let i=e.target,s=i.files?.[0];if(i.value="",!(!s||!this._config)){this._busy=!0,this._error="";try{let o=await Lo(s);this._emit({...this._config,image:o,image_fit:this._config.image_fit??"contain"})}catch(o){this._error=o instanceof Error?o.message:"That picture could not be used."}finally{this._busy=!1}}};this._remove=()=>{if(!this._config)return;let{image:e,image_fit:i,...s}=this._config;this._error="",this._emit(s)};this._fit=e=>()=>{this._config&&this._emit({...this._config,image_fit:e})};this._openPicker=()=>{this.renderRoot.querySelector("input[type=file]")?.click()};this._busy=!1,this._error=""}static{this.properties={hass:{attribute:!1},_config:{state:!0},_busy:{state:!0},_error:{state:!0}}}static{this.styles=m`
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
  `}setConfig(e){this._config=e}_emit(e){this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){if(!this._config)return c;let{image:e}=this._config,i=this._config.image_fit==="cover"?"cover":"contain";return h`
      <ha-form .hass=${this.hass} .data=${this._config} .schema=${this._schema} .computeLabel=${this._label} @value-changed=${this._changed}></ha-form>
      <section class="photo" aria-label="Own picture of the bed">
        <div class="head">Own picture</div>
        <div class="row">
          ${e?h`<div class="preview"><img src=${e} alt="Preview of your bed picture" style="object-fit:${i}" /></div>`:c}
          <div class="actions">
            <button type="button" class="primary" ?disabled=${this._busy} @click=${this._openPicker}>${this._busy?"Preparing…":e?"Change picture":"Choose picture"}</button>
            ${e?h`<button type="button" ?disabled=${this._busy} @click=${this._remove}>Remove</button>`:c}
          </div>
          <input type="file" accept="image/*" aria-label="Choose a picture of the bed" @change=${this._pick} />
        </div>
        ${e?h`<fieldset>
              <legend>Fit</legend>
              <label class="seg"><input type="radio" name="fit" .checked=${i==="contain"} @change=${this._fit("contain")} /><span>Fit whole picture</span></label>
              <label class="seg"><input type="radio" name="fit" .checked=${i==="cover"} @change=${this._fit("cover")} /><span>Fill frame</span></label>
            </fieldset>`:c}
        ${this._error?h`<p class="error" role="alert">${this._error}</p>`:c}
        <p class="hint">Stays on this dashboard only. Transparent edges are trimmed and the picture is shrunk to fit.</p>
      </section>
    `}};$e("catmat",[K,O,W,J,X,Z,Q]);for(let[r,t]of[["catmat-dial",we],["catmat-day",ye],["catmat-card-editor",xe],["catmat-card",ve]])customElements.get(r)||customElements.define(r,t);var Zr=window;Zr.customCards?.some(r=>r.type==="catmat-card")||(Zr.customCards??=[]).push({type:"catmat-card",name:"CatMat heated bed",description:"Warm the cat's bed, see how warm it is and set its schedule.",preview:!0});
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
