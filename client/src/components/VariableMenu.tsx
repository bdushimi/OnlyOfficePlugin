import React from 'react';

interface VariableMenuProps {
  onVariableClick: (variable: string) => void;
}

const VARIABLES = [
  '{{student_name}}',
  '{{student_class}}',
  '{{book_title}}',
  '{{book_isbn}}',
  '{{barcode}}',
  '{{loan_date}}',
  '{{return_date}}',
  '{{school_name}}',
  '{{teacher_name}}',
  '{{subject}}',
  '{{grade}}',
  '{{assignment_title}}',
  '{{due_date}}',
  '{{current_date}}',
  '{{current_time}}'
];

export default function VariableMenu({ onVariableClick }: VariableMenuProps) {
  return (
    <div style={{
      width: '250px',
      height: '100%',
      borderLeft: '1px solid #ccc',
      backgroundColor: '#f8f9fa',
      padding: '16px',
      overflowY: 'auto'
    }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#333' }}>
        Variables
      </h3>
      <p style={{ 
        margin: '0 0 16px 0', 
        fontSize: '12px', 
        color: '#666',
        lineHeight: '1.4'
      }}>
        Click a variable to insert it at the cursor position in the document.
      </p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {VARIABLES.map((variable, index) => (
          <button
            key={index}
            onMouseDown={(e) => {
              // Prevent the button from stealing focus from the editor
              e.preventDefault();
              e.stopPropagation();
              // Pre-copy to clipboard immediately to speed up paste
              navigator.clipboard.writeText(variable).catch(() => {});
            }}
            onMouseUp={(e) => {
              // Keep the editor focused and trigger the handler
              e.preventDefault();
              e.stopPropagation();
              onVariableClick(variable);
            }}
            style={{
              padding: '8px 12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: '#fff',
              cursor: 'pointer',
              fontSize: '12px',
              fontFamily: 'monospace',
              textAlign: 'left',
              transition: 'all 0.2s ease',
              wordBreak: 'break-all'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e3f2fd';
              e.currentTarget.style.borderColor = '#2196f3';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fff';
              e.currentTarget.style.borderColor = '#ddd';
            }}
          >
            {variable}
          </button>
        ))}
      </div>
      
      <div style={{ 
        marginTop: '20px', 
        padding: '12px', 
        backgroundColor: '#e8f5e8', 
        borderRadius: '4px',
        fontSize: '11px',
        color: '#2e7d32'
      }}>
        <strong>Tip:</strong> Place your cursor in the document where you want to insert the variable, then click the variable above.
      </div>
    </div>
  );
}
