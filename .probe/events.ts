{
function watch(target: HTMLInputElement) {
  const listener = (event: InputEvent) => console.log(event.inputType);
  target.addEventListener("beforeinput", listener);
  return () => target.removeEventListener("beforeinput", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("input", listener);
  return () => target.removeEventListener("input", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("change", listener);
  return () => target.removeEventListener("change", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("invalid", listener);
  return () => target.removeEventListener("invalid", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("select", listener);
  return () => target.removeEventListener("select", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("focus", listener);
  return () => target.removeEventListener("focus", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("blur", listener);
  return () => target.removeEventListener("blur", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("focusin", listener);
  return () => target.removeEventListener("focusin", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("focusout", listener);
  return () => target.removeEventListener("focusout", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: KeyboardEvent) => console.log(event.key);
  target.addEventListener("keydown", listener);
  return () => target.removeEventListener("keydown", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: KeyboardEvent) => console.log(event.key);
  target.addEventListener("keyup", listener);
  return () => target.removeEventListener("keyup", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: CompositionEvent) => console.log(event.data);
  target.addEventListener("compositionstart", listener);
  return () => target.removeEventListener("compositionstart", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: CompositionEvent) => console.log(event.data);
  target.addEventListener("compositionupdate", listener);
  return () => target.removeEventListener("compositionupdate", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: CompositionEvent) => console.log(event.data);
  target.addEventListener("compositionend", listener);
  return () => target.removeEventListener("compositionend", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: ClipboardEvent) => console.log(event.clipboardData);
  target.addEventListener("copy", listener);
  return () => target.removeEventListener("copy", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: ClipboardEvent) => console.log(event.clipboardData);
  target.addEventListener("paste", listener);
  return () => target.removeEventListener("paste", listener);
}
}
{
function watch(target: HTMLInputElement) {
  const listener = (event: ClipboardEvent) => console.log(event.clipboardData);
  target.addEventListener("cut", listener);
  return () => target.removeEventListener("cut", listener);
}
}
{
function watch(target: HTMLFormElement) {
  const listener = (event: FormDataEvent) => console.log(event.formData);
  target.addEventListener("formdata", listener);
  return () => target.removeEventListener("formdata", listener);
}
}
{
function watch(target: HTMLFormElement) {
  const listener = (event: SubmitEvent) => console.log(event.submitter);
  target.addEventListener("submit", listener);
  return () => target.removeEventListener("submit", listener);
}
}
{
function watch(target: HTMLFormElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("reset", listener);
  return () => target.removeEventListener("reset", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("click", listener);
  return () => target.removeEventListener("click", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("dblclick", listener);
  return () => target.removeEventListener("dblclick", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("auxclick", listener);
  return () => target.removeEventListener("auxclick", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("contextmenu", listener);
  return () => target.removeEventListener("contextmenu", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mousedown", listener);
  return () => target.removeEventListener("mousedown", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseup", listener);
  return () => target.removeEventListener("mouseup", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseenter", listener);
  return () => target.removeEventListener("mouseenter", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseleave", listener);
  return () => target.removeEventListener("mouseleave", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mousemove", listener);
  return () => target.removeEventListener("mousemove", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseover", listener);
  return () => target.removeEventListener("mouseover", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseout", listener);
  return () => target.removeEventListener("mouseout", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: WheelEvent) => console.log(event.deltaY);
  target.addEventListener("wheel", listener);
  return () => target.removeEventListener("wheel", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerdown", listener);
  return () => target.removeEventListener("pointerdown", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerup", listener);
  return () => target.removeEventListener("pointerup", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointermove", listener);
  return () => target.removeEventListener("pointermove", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointercancel", listener);
  return () => target.removeEventListener("pointercancel", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerenter", listener);
  return () => target.removeEventListener("pointerenter", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerleave", listener);
  return () => target.removeEventListener("pointerleave", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerover", listener);
  return () => target.removeEventListener("pointerover", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerout", listener);
  return () => target.removeEventListener("pointerout", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("gotpointercapture", listener);
  return () => target.removeEventListener("gotpointercapture", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("lostpointercapture", listener);
  return () => target.removeEventListener("lostpointercapture", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragstart", listener);
  return () => target.removeEventListener("dragstart", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragend", listener);
  return () => target.removeEventListener("dragend", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("drag", listener);
  return () => target.removeEventListener("drag", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragenter", listener);
  return () => target.removeEventListener("dragenter", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragleave", listener);
  return () => target.removeEventListener("dragleave", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragover", listener);
  return () => target.removeEventListener("dragover", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("drop", listener);
  return () => target.removeEventListener("drop", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("loadedmetadata", listener);
  return () => target.removeEventListener("loadedmetadata", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("loadeddata", listener);
  return () => target.removeEventListener("loadeddata", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("loadstart", listener);
  return () => target.removeEventListener("loadstart", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("canplay", listener);
  return () => target.removeEventListener("canplay", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("canplaythrough", listener);
  return () => target.removeEventListener("canplaythrough", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("play", listener);
  return () => target.removeEventListener("play", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("playing", listener);
  return () => target.removeEventListener("playing", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("pause", listener);
  return () => target.removeEventListener("pause", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("waiting", listener);
  return () => target.removeEventListener("waiting", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("stalled", listener);
  return () => target.removeEventListener("stalled", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("suspend", listener);
  return () => target.removeEventListener("suspend", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: ProgressEvent) => console.log(event.loaded);
  target.addEventListener("progress", listener);
  return () => target.removeEventListener("progress", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("durationchange", listener);
  return () => target.removeEventListener("durationchange", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("timeupdate", listener);
  return () => target.removeEventListener("timeupdate", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("ratechange", listener);
  return () => target.removeEventListener("ratechange", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("volumechange", listener);
  return () => target.removeEventListener("volumechange", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("seeking", listener);
  return () => target.removeEventListener("seeking", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("seeked", listener);
  return () => target.removeEventListener("seeked", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("ended", listener);
  return () => target.removeEventListener("ended", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("emptied", listener);
  return () => target.removeEventListener("emptied", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: UIEvent) => console.log(event.type);
  target.addEventListener("abort", listener);
  return () => target.removeEventListener("abort", listener);
}
}
{
function watch(target: HTMLVideoElement) {
  const listener = (event: ErrorEvent) => console.log(event.message);
  target.addEventListener("error", listener);
  return () => target.removeEventListener("error", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: AnimationEvent) => console.log(event.animationName);
  target.addEventListener("animationstart", listener);
  return () => target.removeEventListener("animationstart", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: AnimationEvent) => console.log(event.animationName);
  target.addEventListener("animationiteration", listener);
  return () => target.removeEventListener("animationiteration", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: AnimationEvent) => console.log(event.animationName);
  target.addEventListener("animationend", listener);
  return () => target.removeEventListener("animationend", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitionrun", listener);
  return () => target.removeEventListener("transitionrun", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitionstart", listener);
  return () => target.removeEventListener("transitionstart", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitionend", listener);
  return () => target.removeEventListener("transitionend", listener);
}
}
{
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitioncancel", listener);
  return () => target.removeEventListener("transitioncancel", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: BeforeUnloadEvent) => console.log(event.type);
  target.addEventListener("beforeunload", listener);
  return () => target.removeEventListener("beforeunload", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("beforeprint", listener);
  return () => target.removeEventListener("beforeprint", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("afterprint", listener);
  return () => target.removeEventListener("afterprint", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: HashChangeEvent) => console.log(event.newURL);
  target.addEventListener("hashchange", listener);
  return () => target.removeEventListener("hashchange", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("languagechange", listener);
  return () => target.removeEventListener("languagechange", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("message", listener);
  return () => target.removeEventListener("message", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("messageerror", listener);
  return () => target.removeEventListener("messageerror", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("offline", listener);
  return () => target.removeEventListener("offline", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("online", listener);
  return () => target.removeEventListener("online", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: PageTransitionEvent) => console.log(event.persisted);
  target.addEventListener("pagehide", listener);
  return () => target.removeEventListener("pagehide", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: PageTransitionEvent) => console.log(event.persisted);
  target.addEventListener("pageshow", listener);
  return () => target.removeEventListener("pageshow", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: PopStateEvent) => console.log(event.state);
  target.addEventListener("popstate", listener);
  return () => target.removeEventListener("popstate", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: PromiseRejectionEvent) => console.log(event.reason);
  target.addEventListener("rejectionhandled", listener);
  return () => target.removeEventListener("rejectionhandled", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: PromiseRejectionEvent) => console.log(event.reason);
  target.addEventListener("unhandledrejection", listener);
  return () => target.removeEventListener("unhandledrejection", listener);
}
}
{
function watch(target: Window) {
  const listener = (event: StorageEvent) => console.log(event.key);
  target.addEventListener("storage", listener);
  return () => target.removeEventListener("storage", listener);
}
}
{
function watch(target: Document) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("DOMContentLoaded", listener);
  return () => target.removeEventListener("DOMContentLoaded", listener);
}
}
{
function watch(target: Document) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("readystatechange", listener);
  return () => target.removeEventListener("readystatechange", listener);
}
}
{
function watch(target: Document) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("visibilitychange", listener);
  return () => target.removeEventListener("visibilitychange", listener);
}
}
{
function watch(target: MediaRecorder) {
  const listener = (event: BlobEvent) => console.log(event.data);
  target.addEventListener("dataavailable", listener);
  return () => target.removeEventListener("dataavailable", listener);
}
}
{
function watch(target: MediaRecorder) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("resume", listener);
  return () => target.removeEventListener("resume", listener);
}
}
{
function watch(target: MediaRecorder) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("start", listener);
  return () => target.removeEventListener("start", listener);
}
}
{
function watch(target: MediaRecorder) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("stop", listener);
  return () => target.removeEventListener("stop", listener);
}
}
{
function watch(target: IDBTransaction) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("complete", listener);
  return () => target.removeEventListener("complete", listener);
}
}
{
function watch(target: IDBTransaction) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("abort", listener);
  return () => target.removeEventListener("abort", listener);
}
}
{
function watch(target: IDBTransaction) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("error", listener);
  return () => target.removeEventListener("error", listener);
}
}
{
function watch(target: IDBOpenDBRequest) {
  const listener = (event: IDBVersionChangeEvent) => console.log(event.oldVersion);
  target.addEventListener("blocked", listener);
  return () => target.removeEventListener("blocked", listener);
}
}
{
function watch(target: IDBOpenDBRequest) {
  const listener = (event: IDBVersionChangeEvent) => console.log(event.oldVersion);
  target.addEventListener("upgradeneeded", listener);
  return () => target.removeEventListener("upgradeneeded", listener);
}
}
{
function watch(target: IDBOpenDBRequest) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("success", listener);
  return () => target.removeEventListener("success", listener);
}
}
{
function watch(target: Worker) {
  const listener = (event: ErrorEvent) => console.log(event.message);
  target.addEventListener("error", listener);
  return () => target.removeEventListener("error", listener);
}
}
{
function watch(target: Worker) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("message", listener);
  return () => target.removeEventListener("message", listener);
}
}
{
function watch(target: Worker) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("messageerror", listener);
  return () => target.removeEventListener("messageerror", listener);
}
}
{
function watch(target: WebSocket) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("open", listener);
  return () => target.removeEventListener("open", listener);
}
}
{
function watch(target: WebSocket) {
  const listener = (event: CloseEvent) => console.log(event.code);
  target.addEventListener("close", listener);
  return () => target.removeEventListener("close", listener);
}
}
{
function watch(target: WebSocket) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("message", listener);
  return () => target.removeEventListener("message", listener);
}
}
{
function watch(target: WebSocket) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("error", listener);
  return () => target.removeEventListener("error", listener);
}
}
{
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("load", listener);
  return () => target.removeEventListener("load", listener);
}
}
{
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("loadend", listener);
  return () => target.removeEventListener("loadend", listener);
}
}
{
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("progress", listener);
  return () => target.removeEventListener("progress", listener);
}
}
{
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("abort", listener);
  return () => target.removeEventListener("abort", listener);
}
}
{
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("error", listener);
  return () => target.removeEventListener("error", listener);
}
}
{
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("loadstart", listener);
  return () => target.removeEventListener("loadstart", listener);
}
}
{
function watch(target: AbortSignal) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("abort", listener);
  return () => target.removeEventListener("abort", listener);
}
}