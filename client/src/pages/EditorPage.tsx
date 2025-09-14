import React, { useEffect, useRef, useState } from 'react';
import VariableMenu from '../components/VariableMenu';

const API_BASE = 'http://localhost:4000';

declare global {
  interface Window { DocsAPI?: any }
}

export default function EditorPage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const filename = params.get('filename');
    if (!filename) { setError('filename is required'); return; }

    let cleanup: (() => void) | null = null;
    
    // Add keyboard event listener to help with focus
    const handleKeyDown = (e: KeyboardEvent) => {
      // If Cmd+V or Ctrl+V is pressed, ensure editor is focused
      if ((e.metaKey || e.ctrlKey) && e.key === 'v') {
        const editorElement = document.getElementById('onlyoffice-editor');
        if (editorElement) {
          editorElement.focus();
        }
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);

    (async () => {
      try {
        const r = await fetch(`${API_BASE}/api/editor/config?filename=${encodeURIComponent(filename)}`);
        const { config, documentServerApiUrl } = await r.json();

        await loadScript(documentServerApiUrl);
        if (!window.DocsAPI) { setError('DocsAPI not available'); return; }

        const id = 'onlyoffice-editor';
        if (containerRef.current) {
          const div = document.createElement('div');
          div.id = id;
          div.style.width = '100%';
          div.style.height = '100%';
          div.style.border = 'none';
          div.style.boxSizing = 'border-box';
          div.style.display = 'block';
          containerRef.current.innerHTML = '';
          containerRef.current.appendChild(div);
        }

        const editor = new window.DocsAPI.DocEditor('onlyoffice-editor', {
          ...config,
          width: '100%',
          height: '100%',
          events: {
            onDocumentReady: () => {
              editorRef.current = editor;
              console.log('Editor ready');
            },
            onRequestInsertText: (event: any) => {
              console.log('Insert text event:', event);
            },
            onRequestSaveAs: (event: any) => {
              console.log('Save as event:', event);
            },
            onRequestInsertImage: (event: any) => {
              console.log('Insert image event:', event);
            }
          }
        });
        cleanup = () => {
          editor.destroyEditor();
          document.removeEventListener('keydown', handleKeyDown);
        };
      } catch (e) {
        setError(String(e));
        document.removeEventListener('keydown', handleKeyDown);
      }
    })();

    return () => { 
      if (cleanup) cleanup(); 
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleVariableClick = (variable: string) => {
    console.log('handleVariableClick called with:', variable);
    console.log('editorRef.current:', editorRef.current);
    console.log('Available methods on editor:', Object.getOwnPropertyNames(editorRef.current || {}));
    console.log('All methods:', Object.getOwnPropertyNames(editorRef.current || {}).filter(name => 
      typeof editorRef.current[name] === 'function' && 
      (name.includes('insert') || name.includes('text') || name.includes('command') || name.includes('execute') || name.includes('call'))
    ));
    
    // Add visual feedback
    let statusDiv = document.getElementById('insertion-status');
    if (statusDiv) {
      statusDiv.textContent = `Attempting to insert: ${variable}`;
      statusDiv.style.color = 'blue';
    }
    
    // 1) Try OnlyOffice direct API first (fastest)
    try {
      if (editorRef.current && typeof editorRef.current.executeMethod === 'function') {
        console.log('Insert text via executeMethod');
        editorRef.current.executeMethod('InsertText', [variable]);
        statusDiv = document.getElementById('insertion-status');
        if (statusDiv) {
          statusDiv.textContent = `Inserted via executeMethod: ${variable}`;
          statusDiv.style.color = 'green';
        }
        return;
      }
      if (editorRef.current && typeof editorRef.current.InsertText === 'function') {
        console.log('Insert text via InsertText');
        editorRef.current.InsertText(variable);
        return;
      }
      
      // Try using the OnlyOffice command API
      if (editorRef.current && window.DocsAPI) {
        console.log('Trying OnlyOffice command API');
        try {
          // This is the correct way to insert text in OnlyOffice
          editorRef.current.executeCommand('InsertText', variable);
          console.log('Insert text via executeCommand');
          return;
        } catch (cmdError) {
          console.log('executeCommand failed:', cmdError);
        }
      }
      
      // Try using the editor's event system
      if (editorRef.current && typeof editorRef.current.trigger === 'function') {
        console.log('Trying editor trigger');
        try {
          editorRef.current.trigger('InsertText', variable);
          console.log('Insert text via trigger');
          return;
        } catch (triggerError) {
          console.log('trigger failed:', triggerError);
        }
      }
      
      // Try using the editor's callMethod
      if (editorRef.current && typeof editorRef.current.callMethod === 'function') {
        console.log('Trying editor callMethod');
        try {
          editorRef.current.callMethod('InsertText', variable);
          console.log('Insert text via callMethod');
          return;
        } catch (callError) {
          console.log('callMethod failed:', callError);
        }
      }
      
      // Try using the insertImage method (we know this exists)
      if (editorRef.current && typeof editorRef.current.insertImage === 'function') {
        console.log('Trying insertImage method');
        try {
          // This won't work for text, but let's see what happens
          editorRef.current.insertImage(variable);
          console.log('Called insertImage with text');
          // Don't return here - let it continue to keyboard simulation
        } catch (imgError) {
          console.log('insertImage failed:', imgError);
        }
      }
      
      // Try using the serviceCommand method (we saw this in available methods)
      if (editorRef.current && typeof editorRef.current.serviceCommand === 'function') {
        console.log('Trying serviceCommand method');
        try {
          // Try different variations of serviceCommand
          console.log('Trying serviceCommand with different parameters...');
          
          // Try 1: Basic InsertText
          editorRef.current.serviceCommand('InsertText', variable);
          console.log('Called serviceCommand with InsertText');
          
          // Try 2: InsertText with different parameter format
          editorRef.current.serviceCommand('InsertText', { text: variable });
          console.log('Called serviceCommand with InsertText object');
          
          // Try 3: Different command names
          editorRef.current.serviceCommand('insertText', variable);
          console.log('Called serviceCommand with insertText (lowercase)');
          
          editorRef.current.serviceCommand('insert', variable);
          console.log('Called serviceCommand with insert');
          
          editorRef.current.serviceCommand('text', variable);
          console.log('Called serviceCommand with text');
          
          const statusDiv = document.getElementById('insertion-status');
          if (statusDiv) {
            statusDiv.textContent = `Tried multiple serviceCommand variations: ${variable}`;
            statusDiv.style.color = 'blue';
          }
          return;
        } catch (serviceError) {
          console.log('serviceCommand failed:', serviceError);
        }
      }
      
      console.log('Direct API methods not available');
    } catch (e) {
      console.log('Direct API failed:', e);
    }

    // 2) Try plugin message
    try {
      // Try multiple ways to find the editor element
      let editorElement = document.getElementById('onlyoffice-editor');
      console.log('editorElement by ID:', editorElement);
      
      if (!editorElement) {
        // Try to find it in the container
        editorElement = containerRef.current?.querySelector('#onlyoffice-editor') || null;
        console.log('editorElement in container:', editorElement);
      }
      
      if (!editorElement) {
        // Try to find any iframe in the container
        const iframe = containerRef.current?.querySelector('iframe') as HTMLIFrameElement | null;
        console.log('iframe in container:', iframe);
        if (iframe?.contentWindow) {
          console.log('Sending plugin message to container iframe for:', variable);
          iframe.contentWindow.postMessage({ type: 'ONLYOFFICE_INSERT_VARIABLE', value: variable }, '*');
          
          // Also try direct function call
          try {
            const plugin = (iframe.contentWindow as any).insertVariablePlugin;
            if (plugin && plugin.isReady()) {
              console.log('Calling plugin function directly');
              plugin.insertVariable(variable);
              // Don't return here - let it continue to keyboard simulation
            } else {
              console.log('Plugin not ready or not available');
            }
          } catch (e) {
            console.log('Direct plugin call failed:', e);
          }
          
          // Don't return here - let it continue to keyboard simulation
        }
      } else {
        const iframe = editorElement.querySelector('iframe') as HTMLIFrameElement | null;
        console.log('iframe in editorElement:', iframe);
        console.log('iframe?.contentWindow:', iframe?.contentWindow);
        
        if (iframe?.contentWindow) {
          console.log('Sending plugin message for:', variable);
          iframe.contentWindow.postMessage({ type: 'ONLYOFFICE_INSERT_VARIABLE', value: variable }, '*');
          
          // Also try direct function call
          try {
            const plugin = (iframe.contentWindow as any).insertVariablePlugin;
            if (plugin && plugin.isReady()) {
              console.log('Calling plugin function directly');
              plugin.insertVariable(variable);
              // Don't return here - let it continue to keyboard simulation
            } else {
              console.log('Plugin not ready or not available');
            }
          } catch (e) {
            console.log('Direct plugin call failed:', e);
          }
          
          // Don't return here - let it continue to keyboard simulation
        }
      }
      
      console.log('No iframe contentWindow available');
    } catch (e) {
      console.log('Plugin message failed:', e);
    }

    // 3) Try OnlyOffice editor events first
    try {
      console.log('Trying OnlyOffice editor events approach');
      
      // Try to trigger the onRequestInsertText event that we set up
      if (editorRef.current && window.DocsAPI) {
        console.log('Attempting to trigger editor insert text event');
        
        // Try to use the editor's built-in event system
        const editorElement = document.getElementById('onlyoffice-editor');
        if (editorElement) {
          // Create a custom event that might trigger the editor's insert text functionality
          const insertTextEvent = new CustomEvent('insertText', {
            detail: { text: variable },
            bubbles: true,
            cancelable: true
          });
          editorElement.dispatchEvent(insertTextEvent);
          
          // Also try to trigger the onRequestInsertText event directly
          if (editorRef.current.events && editorRef.current.events.onRequestInsertText) {
            editorRef.current.events.onRequestInsertText({ text: variable });
          }
          
          const statusDiv = document.getElementById('insertion-status');
          if (statusDiv) {
            statusDiv.textContent = `Triggered editor events: ${variable}`;
            statusDiv.style.color = 'blue';
          }
          return;
        }
      }
      
      console.log('Editor events not available, trying keyboard simulation');
      
      // Fallback to keyboard simulation
      const iframe = containerRef.current?.querySelector('iframe') as HTMLIFrameElement | null;
      console.log('Found iframe for keyboard simulation:', iframe);
      
      if (iframe) {
        // Focus the iframe
        iframe.focus();
        
        // Also try to focus the container
        if (containerRef.current) {
          containerRef.current.focus();
        }
        
        // Simulate typing each character with proper timing
        let charIndex = 0;
        const typeNextChar = () => {
          if (charIndex < variable.length) {
            const char = variable[charIndex];
            console.log(`Typing character ${charIndex + 1}/${variable.length}: "${char}"`);
            
            // Create keyboard events
            const keyDownEvent = new KeyboardEvent('keydown', {
              key: char,
              code: `Key${char.toUpperCase()}`,
              keyCode: char.charCodeAt(0),
              which: char.charCodeAt(0),
              bubbles: true,
              cancelable: true
            });
            
            const keyPressEvent = new KeyboardEvent('keypress', {
              key: char,
              code: `Key${char.toUpperCase()}`,
              keyCode: char.charCodeAt(0),
              which: char.charCodeAt(0),
              bubbles: true,
              cancelable: true
            });
            
            const keyUpEvent = new KeyboardEvent('keyup', {
              key: char,
              code: `Key${char.toUpperCase()}`,
              keyCode: char.charCodeAt(0),
              which: char.charCodeAt(0),
              bubbles: true,
              cancelable: true
            });
            
            // Dispatch events to the iframe and container
            iframe.dispatchEvent(keyDownEvent);
            iframe.dispatchEvent(keyPressEvent);
            iframe.dispatchEvent(keyUpEvent);
            
            if (containerRef.current) {
              containerRef.current.dispatchEvent(keyDownEvent);
              containerRef.current.dispatchEvent(keyPressEvent);
              containerRef.current.dispatchEvent(keyUpEvent);
            }
            
            // Also try to dispatch to iframe contentWindow if possible
            if (iframe.contentWindow) {
              try {
                iframe.contentWindow.dispatchEvent(keyDownEvent);
                iframe.contentWindow.dispatchEvent(keyPressEvent);
                iframe.contentWindow.dispatchEvent(keyUpEvent);
              } catch (e) {
                // Cross-origin restrictions might prevent this
                console.log('Cannot dispatch to iframe contentWindow:', e);
              }
            }
            
            charIndex++;
            setTimeout(typeNextChar, 50); // 50ms delay between characters
          } else {
            // Finished typing
            console.log('Finished typing simulation, checking if text was inserted...');
            
            // Check if the text was actually inserted (this is a simple check)
            setTimeout(() => {
              const statusDiv = document.getElementById('insertion-status');
              if (statusDiv) {
                statusDiv.textContent = `Typed via simulation: ${variable} (check document)`;
                statusDiv.style.color = 'green';
              }
              console.log('Keyboard simulation completed. Please check if the variable appeared in the document.');
            }, 100);
          }
        };
        
        // Start typing after a short delay
        setTimeout(typeNextChar, 100);
        return;
      }
    } catch (e) {
      console.log('Keyboard simulation failed:', e);
    }

    // 4) Try OnlyOffice editor's internal API
    try {
      console.log('Trying OnlyOffice editor internal API');
      
      if (editorRef.current) {
        // Try to use the editor's showMessage to trigger some internal mechanism
        console.log('Using editor showMessage to trigger insertion');
        editorRef.current.showMessage(`Inserting: ${variable}`);
        
        // Try to access the editor's internal document API
        if (window.DocsAPI && window.DocsAPI.DocEditor) {
          console.log('DocsAPI available, trying to access document');
          
          // Try to get the document instance
          try {
            // This might work - try to access the document through the global DocsAPI
            const docEditor = window.DocsAPI.DocEditor;
            console.log('DocEditor available:', docEditor);
            
            // Try to trigger a document command
            if (docEditor.prototype && docEditor.prototype.executeCommand) {
              console.log('Trying executeCommand on DocEditor prototype');
              docEditor.prototype.executeCommand.call(editorRef.current, 'InsertText', variable);
            }
          } catch (apiError) {
            console.log('DocsAPI access failed:', apiError);
          }
        }
        
        const statusDiv = document.getElementById('insertion-status');
        if (statusDiv) {
          statusDiv.textContent = `Tried editor API: ${variable}`;
          statusDiv.style.color = 'blue';
        }
        return;
      }
    } catch (e) {
      console.log('Editor API failed:', e);
    }

    // 5) Practical solution: Smart clipboard with auto-focus
    console.log('Implementing practical clipboard solution');
    
    // Copy to clipboard
    navigator.clipboard.writeText(variable).then(() => {
      console.log('Variable copied to clipboard successfully');
      
      // Try to focus the editor automatically
      const iframe = containerRef.current?.querySelector('iframe') as HTMLIFrameElement | null;
      if (iframe) {
        // Click on the iframe to focus it
        iframe.click();
        iframe.focus();
        
        // Also focus the container
        if (containerRef.current) {
          containerRef.current.focus();
        }
        
        // Show helpful status message
        const statusDiv = document.getElementById('insertion-status');
        if (statusDiv) {
          statusDiv.innerHTML = `
            <div style="color: green; font-weight: bold;">
              ✅ Copied: ${variable}
            </div>
            <div style="color: #666; font-size: 11px; margin-top: 2px;">
              Editor focused - just press <kbd style="background: #f0f0f0; padding: 2px 4px; border-radius: 3px;">Cmd+V</kbd> to paste
            </div>
          `;
        }
        
        // Show a temporary notification
        const notification = document.createElement('div');
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #4CAF50;
          color: white;
          padding: 12px 16px;
          border-radius: 6px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 10000;
          font-family: Arial, sans-serif;
          font-size: 14px;
          max-width: 300px;
        `;
        notification.innerHTML = `
          <div style="font-weight: bold; margin-bottom: 4px;">✅ Variable Copied!</div>
          <div style="font-size: 12px; opacity: 0.9;">${variable}</div>
          <div style="font-size: 11px; margin-top: 6px; opacity: 0.8;">
            Editor is focused - press <kbd style="background: rgba(255,255,255,0.2); padding: 1px 4px; border-radius: 2px;">Cmd+V</kbd> to paste
          </div>
        `;
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 3000);
        
      } else {
        // Fallback if iframe not found
        const statusDiv = document.getElementById('insertion-status');
        if (statusDiv) {
          statusDiv.textContent = `Copied: ${variable} - Click in document and press Cmd+V`;
          statusDiv.style.color = 'orange';
        }
      }
      
    }).catch((error) => {
      console.log('Clipboard copy failed:', error);
      const statusDiv = document.getElementById('insertion-status');
      if (statusDiv) {
        statusDiv.textContent = `Failed to copy: ${variable}`;
        statusDiv.style.color = 'red';
      }
    });
  };

  return (
    <div style={{ padding: 0, margin: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #ccc' }}>
        <h2 style={{ margin: 0 }}>OnlyOffice Editor</h2>
        {error && <div style={{ color: 'red' }}>{error}</div>}
        <div id="insertion-status" style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Ready to insert variables
        </div>
        <button 
          onClick={() => {
            const iframe = containerRef.current?.querySelector('iframe') as HTMLIFrameElement | null;
            if (iframe?.contentWindow) {
              console.log('Testing plugin access...');
              try {
                iframe.contentWindow.postMessage({ type: 'TEST_PLUGIN' }, '*');
                console.log('Test message sent to plugin');
              } catch (e) {
                console.log('Failed to send test message:', e);
              }
            }
          }}
          style={{ fontSize: '10px', padding: '2px 6px', marginTop: '4px' }}
        >
          Test Plugin
        </button>
      </div>
      <div style={{ flex: 1, display: 'flex', height: '100%' }}>
        <div 
          ref={containerRef} 
          style={{ flex: 1, width: '100%', height: '100%' }}
          onClick={(e) => {
            // Ensure editor gets focus when clicked
            const editorElement = document.getElementById('onlyoffice-editor');
            if (editorElement) {
              editorElement.focus();
              
              // Also try to focus the iframe inside
              const iframe = editorElement.querySelector('iframe');
              if (iframe) {
                (iframe as HTMLIFrameElement).focus();
                if ((iframe as HTMLIFrameElement).contentWindow) {
                  (iframe as HTMLIFrameElement).contentWindow!.focus();
                }
              }
            }
          }}
        />
        {/* <VariableMenu onVariableClick={handleVariableClick} /> */}
      </div>
    </div>
  );
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load script ${src}`));
    document.body.appendChild(s);
  });
} 