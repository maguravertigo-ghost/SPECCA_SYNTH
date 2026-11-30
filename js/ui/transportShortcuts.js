export function isTransportSpace(event){
    return !event.defaultPrevented&&!event.repeat&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.shiftKey&&
        (event.code==='Space'||event.key===' ')&&
        !event.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[data-test-note],[data-key]');
}
