# Insert Variable Internal Plugin - Debug Guide

## 🔧 What I Fixed

### **Original Issues:**
1. **Overly Complex Code**: 400+ lines with multiple fallback methods
2. **Incorrect API Usage**: Wrong API patterns for internal plugins
3. **Poor Error Handling**: No clear feedback on what went wrong
4. **Confusing Logic**: Multiple API approaches conflicting with each other

### **New Implementation:**
1. **Clean & Simple**: ~300 lines with clear logic flow
2. **Correct API**: Uses `executeMethod` first, then `callCommand` fallback
3. **Real-time Feedback**: Status messages show exactly what's happening
4. **Proper Internal Plugin Pattern**: Uses `isInsideMode: true` correctly

## 🎯 How the Fixed Plugin Works

### **API Methods Used (in order):**
1. **Primary**: `window.Asc.plugin.executeMethod('InputText', [text])`
2. **Fallback**: `window.Asc.plugin.callCommand(() => Api.InputText(text))`

### **Key Changes:**
- Removed complex parent window access attempts
- Removed clipboard fallback methods
- Simplified initialization
- Added clear status messages
- Uses modern ES6 syntax where appropriate

## 🐛 How to Debug

### **1. Open Browser Console**
Press F12 → Console tab

### **2. Look for These Messages:**
```
✅ Insert Variable (Internal) plugin script loaded
=== ONLYOFFICE PLUGIN INIT ===
=== PLUGIN INITIALIZATION ===
✅ Plugin initialized successfully
```

### **3. When Clicking a Variable:**
```
Button clicked: {{variable_name}}
=== INSERTING VARIABLE ===
Using executeMethod API (or Using callCommand API)
✅ Successfully inserted via executeMethod
```

### **4. Common Issues & Solutions:**

**Problem**: "API not available"
**Solution**: Plugin not properly initialized by OnlyOffice

**Problem**: No console messages when clicking
**Solution**: JavaScript error - check for syntax errors

**Problem**: Plugin shows but buttons don't work
**Solution**: Event listeners not attached - check DOM rendering

**Problem**: Variables insert but at wrong location
**Solution**: Document focus issue - click in document first

## 📊 Testing Steps

1. **Open OnlyOffice document**
2. **Open browser console (F12)**
3. **Click on "Insert Variable (Internal)" in plugins menu**
4. **Check console for initialization messages**
5. **Click in the document to set cursor position**
6. **Click any variable button**
7. **Check status message in plugin panel**
8. **Verify variable appears in document at cursor**

## 🔍 Status Messages

- **"Loading..."** - Plugin starting up
- **"Ready to insert variables"** - Plugin ready to use
- **"Inserting: [Variable]..."** - Processing click
- **"✅ Inserted: [Variable]"** - Success
- **"❌ API not available"** - OnlyOffice API issue
- **"❌ Error: [message]"** - Something went wrong

The plugin should now work correctly! If it still doesn't insert text, check the browser console for specific error messages.