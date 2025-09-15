import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { nanoid } from 'nanoid';
import { fileURLToPath } from 'url';
const app = express();
app.use(cors());
app.use(express.json());
// Serve plugins relative to compiled server directory (ESM-safe __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirnameSafe = path.dirname(__filename);
app.use('/plugins', express.static(path.join(__dirnameSafe, '../public/plugins')));
const PORT = 4000;
// Sample variables - in production this would come from your database
const VARIABLES = [
    // Student Information
    { id: '1', key: '{{student_names}}', label: 'Student Names', description: 'Full name of the student', category: 'student', icon: '👤' },
    { id: '2', key: '{{student_first_name}}', label: 'Student First Name', description: 'First name only', category: 'student', icon: '👤' },
    { id: '3', key: '{{student_last_name}}', label: 'Student Last Name', description: 'Last name only', category: 'student', icon: '👤' },
    { id: '4', key: '{{student_class}}', label: 'Student Class', description: 'Class or grade level', category: 'student', icon: '🎓' },
    { id: '5', key: '{{student_id}}', label: 'Student ID', description: 'Unique student identifier', category: 'student', icon: '🆔' },
    { id: '6', key: '{{student_email}}', label: 'Student Email', description: 'Student email address', category: 'student', icon: '📧' },
    { id: '7', key: '{{student_phone}}', label: 'Student Phone', description: 'Student phone number', category: 'student', icon: '📞' },
    { id: '8', key: '{{student_address}}', label: 'Student Address', description: 'Student home address', category: 'student', icon: '🏠' },
    { id: '9', key: '{{student_age}}', label: 'Student Age', description: 'Age of the student', category: 'student', icon: '🎂' },
    { id: '10', key: '{{student_gender}}', label: 'Student Gender', description: 'Gender of the student', category: 'student', icon: '⚧' },
    // Document Information
    { id: '11', key: '{{book_title}}', label: 'Book Title', description: 'Title of the book or document', category: 'document', icon: '📚' },
    { id: '12', key: '{{book_author}}', label: 'Book Author', description: 'Author of the book', category: 'document', icon: '✍️' },
    { id: '13', key: '{{book_isbn}}', label: 'Book ISBN', description: 'ISBN number of the book', category: 'document', icon: '🔢' },
    { id: '14', key: '{{barcode}}', label: 'Barcode', description: 'Document or book barcode', category: 'document', icon: '⚡' },
    { id: '15', key: '{{school_name}}', label: 'School Name', description: 'Name of the educational institution', category: 'document', icon: '🏫' },
    { id: '16', key: '{{teacher_name}}', label: 'Teacher Name', description: 'Name of the teacher or instructor', category: 'document', icon: '👨‍🏫' },
    { id: '17', key: '{{course_name}}', label: 'Course Name', description: 'Name of the course or subject', category: 'document', icon: '📖' },
    { id: '18', key: '{{semester}}', label: 'Semester', description: 'Current semester or term', category: 'document', icon: '📅' },
    { id: '19', key: '{{academic_year}}', label: 'Academic Year', description: 'Current academic year', category: 'document', icon: '🗓️' },
    { id: '20', key: '{{document_title}}', label: 'Document Title', description: 'Title of the current document', category: 'document', icon: '📄' },
    // System Information
    { id: '21', key: '{{current_date}}', label: 'Current Date', description: 'Today\'s date', category: 'system', icon: '📅' },
    { id: '22', key: '{{current_time}}', label: 'Current Time', description: 'Current time', category: 'system', icon: '🕒' },
    { id: '23', key: '{{timestamp}}', label: 'Timestamp', description: 'Full date and time timestamp', category: 'system', icon: '⏰' },
    { id: '24', key: '{{current_year}}', label: 'Current Year', description: 'Current year', category: 'system', icon: '📆' },
    { id: '25', key: '{{current_month}}', label: 'Current Month', description: 'Current month', category: 'system', icon: '📆' },
    { id: '26', key: '{{current_day}}', label: 'Current Day', description: 'Current day of month', category: 'system', icon: '📆' },
    { id: '27', key: '{{user_name}}', label: 'User Name', description: 'Name of the current user', category: 'system', icon: '👤' },
    { id: '28', key: '{{user_email}}', label: 'User Email', description: 'Email of the current user', category: 'system', icon: '📧' },
    { id: '29', key: '{{page_number}}', label: 'Page Number', description: 'Current page number', category: 'system', icon: '📄' },
    { id: '30', key: '{{total_pages}}', label: 'Total Pages', description: 'Total number of pages', category: 'system', icon: '📄' },
    // Contact Information
    { id: '31', key: '{{parent_name}}', label: 'Parent Name', description: 'Name of parent or guardian', category: 'contact', icon: '👨‍👩‍👧‍👦' },
    { id: '32', key: '{{parent_email}}', label: 'Parent Email', description: 'Parent email address', category: 'contact', icon: '📧' },
    { id: '33', key: '{{parent_phone}}', label: 'Parent Phone', description: 'Parent phone number', category: 'contact', icon: '📞' },
    { id: '34', key: '{{emergency_contact}}', label: 'Emergency Contact', description: 'Emergency contact person', category: 'contact', icon: '🚨' },
    { id: '35', key: '{{emergency_phone}}', label: 'Emergency Phone', description: 'Emergency contact phone', category: 'contact', icon: '📞' },
    // Financial Information
    { id: '36', key: '{{tuition_fee}}', label: 'Tuition Fee', description: 'Student tuition fee amount', category: 'financial', icon: '💰' },
    { id: '37', key: '{{payment_due_date}}', label: 'Payment Due Date', description: 'Next payment due date', category: 'financial', icon: '📅' },
    { id: '38', key: '{{balance_due}}', label: 'Balance Due', description: 'Outstanding balance amount', category: 'financial', icon: '💳' },
    { id: '39', key: '{{payment_status}}', label: 'Payment Status', description: 'Current payment status', category: 'financial', icon: '✅' },
    { id: '40', key: '{{scholarship_amount}}', label: 'Scholarship Amount', description: 'Scholarship or discount amount', category: 'financial', icon: '🎓' }
];
// OnlyOffice Cloud API configuration
const ONLYOFFICE_CLOUD_API_URL = process.env.ONLYOFFICE_CLOUD_API_URL || 'https://api.onlyoffice.com';
const ONLYOFFICE_CLOUD_APP_ID = process.env.ONLYOFFICE_CLOUD_APP_ID || '';
const ONLYOFFICE_CLOUD_APP_SECRET = process.env.ONLYOFFICE_CLOUD_APP_SECRET || '';
const EXTERNAL_BASE_URL = process.env.EXTERNAL_BASE_URL || `http://localhost:${PORT}`;
const STORAGE_DIR = path.join(process.cwd(), 'storage');
const TEMPLATES_DIR = path.join(STORAGE_DIR, 'templates');
const OUTPUT_DIR = path.join(STORAGE_DIR, 'output');
for (const dir of [STORAGE_DIR, TEMPLATES_DIR, OUTPUT_DIR]) {
    if (!fs.existsSync(dir))
        fs.mkdirSync(dir, { recursive: true });
}
const upload = multer({ dest: path.join(STORAGE_DIR, 'uploads') });
// Health
app.get('/api/health', (_req, res) => {
    res.json({
        ok: true,
        onlyofficeCloud: ONLYOFFICE_CLOUD_API_URL,
        hasCredentials: !!(ONLYOFFICE_CLOUD_APP_ID && ONLYOFFICE_CLOUD_APP_SECRET),
        externalBase: EXTERNAL_BASE_URL
    });
});
// Variables API endpoints
app.get('/api/variables', (req, res) => {
    const { search, category, limit } = req.query;
    let filteredVariables = VARIABLES;
    // Filter by category if specified
    if (category && typeof category === 'string') {
        filteredVariables = filteredVariables.filter(v => v.category === category);
    }
    // Search functionality - searches in key, label, and description
    if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        filteredVariables = filteredVariables.filter(v => v.key.toLowerCase().includes(searchLower) ||
            v.label.toLowerCase().includes(searchLower) ||
            (v.description && v.description.toLowerCase().includes(searchLower)));
    }
    // Limit results if specified
    if (limit && typeof limit === 'string') {
        const limitNum = parseInt(limit, 10);
        if (!isNaN(limitNum) && limitNum > 0) {
            filteredVariables = filteredVariables.slice(0, limitNum);
        }
    }
    res.json({
        variables: filteredVariables,
        total: filteredVariables.length,
        categories: [...new Set(VARIABLES.map(v => v.category))]
    });
});
// Get variables by category
app.get('/api/variables/categories', (_req, res) => {
    const categories = [...new Set(VARIABLES.map(v => v.category))];
    const categorizedVariables = categories.reduce((acc, category) => {
        acc[category] = VARIABLES.filter(v => v.category === category);
        return acc;
    }, {});
    res.json({
        categories: categorizedVariables,
        categoryList: categories
    });
});
// Search suggestions endpoint
app.get('/api/variables/suggestions', (req, res) => {
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.length < 2) {
        return res.json({ suggestions: [] });
    }
    const searchLower = q.toLowerCase();
    const suggestions = VARIABLES
        .filter(v => v.key.toLowerCase().includes(searchLower) ||
        v.label.toLowerCase().includes(searchLower) ||
        (v.description && v.description.toLowerCase().includes(searchLower)))
        .slice(0, 10) // Limit to 10 suggestions
        .map(v => ({
        id: v.id,
        key: v.key,
        label: v.label,
        category: v.category,
        icon: v.icon
    }));
    res.json({ suggestions });
});
// List templates
app.get('/api/templates', (_req, res) => {
    const files = fs.readdirSync(TEMPLATES_DIR).filter((f) => f.endsWith('.docx'));
    res.json(files.map((name) => ({ name, url: `/api/templates/${encodeURIComponent(name)}` })));
});
// Download template
app.get('/api/templates/:name', (req, res) => {
    const filePath = path.join(TEMPLATES_DIR, req.params.name);
    if (!fs.existsSync(filePath))
        return res.status(404).send('Not found');
    res.download(filePath);
});
// Upload template
app.post('/api/templates', upload.single('file'), (req, res) => {
    if (!req.file)
        return res.status(400).send('No file');
    const original = req.file.originalname.endsWith('.docx') ? req.file.originalname : `${req.file.originalname}.docx`;
    const target = path.join(TEMPLATES_DIR, original);
    fs.renameSync(req.file.path, target);
    res.json({ name: original });
});
// Delete template
app.delete('/api/templates/:name', (req, res) => {
    const filePath = path.join(TEMPLATES_DIR, req.params.name);
    if (!fs.existsSync(filePath))
        return res.status(404).send('Not found');
    fs.unlinkSync(filePath);
    res.json({ deleted: req.params.name });
});
// Create new template by name (optionally clone from an existing .docx)
app.post('/api/templates/new', async (req, res) => {
    const { name, from } = req.body;
    if (!name || typeof name !== 'string')
        return res.status(400).json({ error: 'name is required' });
    const safeName = name.endsWith('.docx') ? name : `${name}.docx`;
    const targetPath = path.join(TEMPLATES_DIR, safeName);
    if (fs.existsSync(targetPath))
        return res.status(409).json({ error: 'File already exists' });
    try {
        if (from && typeof from === 'string') {
            const sourcePath = path.join(TEMPLATES_DIR, from);
            if (!fs.existsSync(sourcePath))
                return res.status(404).json({ error: 'Source template not found' });
            fs.copyFileSync(sourcePath, targetPath);
            return res.json({ name: safeName, url: `/api/templates/${encodeURIComponent(safeName)}` });
        }
        // If no source provided, generate a minimal blank .docx on the fly
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();
        zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\
<Default Extension="xml" ContentType="application/xml"/>\
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>\
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>\
</Types>');
        zip.folder('_rels').file('.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="/word/document.xml"/>\
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="/docProps/core.xml"/>\
</Relationships>');
        zip.folder('docProps').file('core.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\
<dc:title></dc:title>\
<dc:creator>OnlyOffice Demo</dc:creator>\
<cp:lastModifiedBy>OnlyOffice Demo</cp:lastModifiedBy>\
<dcterms:created xsi:type="dcterms:W3CDTF">2024-01-01T00:00:00Z</dcterms:created>\
<dcterms:modified xsi:type="dcterms:W3CDTF">2024-01-01T00:00:00Z</dcterms:modified>\
</cp:coreProperties>');
        zip.folder('word').file('styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>\
</w:styles>');
        zip.folder('word').file('document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\
<w:body>\
<w:p><w:r><w:t></w:t></w:r></w:p>\
<w:sectPr/>\
</w:body>\
</w:document>');
        const buf = await zip.generateAsync({ type: 'nodebuffer' });
        fs.writeFileSync(targetPath, buf);
        return res.json({ name: safeName, url: `/api/templates/${encodeURIComponent(safeName)}` });
    }
    catch (e) {
        return res.status(500).json({ error: 'Failed to create document', details: String(e) });
    }
});
// Generate OnlyOffice Cloud editor config for a template
app.get('/api/editor/config', async (req, res) => {
    const { filename } = req.query;
    if (!filename)
        return res.status(400).json({ error: 'filename query is required' });
    const filePath = path.join(TEMPLATES_DIR, filename);
    if (!fs.existsSync(filePath))
        return res.status(404).json({ error: 'Template not found' });
    const fileUrl = `${EXTERNAL_BASE_URL}/api/templates/${encodeURIComponent(filename)}`;
    const callbackUrl = `${EXTERNAL_BASE_URL}/api/editor/callback/${encodeURIComponent(filename)}`;
    const docKey = `${filename}-${fs.statSync(filePath).mtimeMs}`;
    const externallistenerPluginUrl = `${EXTERNAL_BASE_URL}/plugins/externallistener/config.json`;
    const insertVariableInternalPluginUrl = `${EXTERNAL_BASE_URL}/plugins/insert-variable-internal/config.json`;
    // If credentials are missing, skip cloud calls and return local config with plugins (menu visible)
    if (!ONLYOFFICE_CLOUD_APP_ID || !ONLYOFFICE_CLOUD_APP_SECRET) {
        return res.json({
            config: {
                document: {
                    fileType: 'docx',
                    title: filename,
                    key: docKey,
                    url: fileUrl,
                    permissions: { edit: true, download: true }
                },
                editorConfig: {
                    callbackUrl,
                    mode: 'edit',
                    author: 'OnlyOffice Demo',
                    width: '100%',
                    height: '100%',
                    customization: { plugins: true },
                    plugins: {
                        pluginsData: [
                            { url: externallistenerPluginUrl },
                            { url: insertVariableInternalPluginUrl }
                        ]
                    }
                },
                documentType: 'word'
            },
            documentServerApiUrl: 'http://localhost:8080/web-apps/apps/api/documents/api.js'
        });
    }
    try {
        // Create document in OnlyOffice Cloud
        const createResponse = await fetch(`${ONLYOFFICE_CLOUD_API_URL}/api/v1/documents`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ONLYOFFICE_CLOUD_APP_SECRET}`
            },
            body: JSON.stringify({
                appId: ONLYOFFICE_CLOUD_APP_ID,
                document: {
                    fileType: 'docx',
                    title: filename,
                    url: fileUrl,
                    key: docKey,
                    permissions: { edit: true, download: true }
                },
                editorConfig: {
                    callbackUrl,
                    mode: 'edit',
                    author: 'OnlyOffice Demo',
                    width: '100%',
                    height: '100%'
                }
            })
        });
        if (!createResponse.ok) {
            const errorText = await createResponse.text();
            return res.status(createResponse.status).json({
                error: 'Failed to create document in OnlyOffice Cloud',
                details: errorText
            });
        }
        const createResult = await createResponse.json();
        // Get editor configuration
        const configResponse = await fetch(`${ONLYOFFICE_CLOUD_API_URL}/api/v1/documents/${createResult.documentId}/config`, {
            headers: {
                'Authorization': `Bearer ${ONLYOFFICE_CLOUD_APP_SECRET}`
            }
        });
        if (!configResponse.ok) {
            const errorText = await configResponse.text();
            return res.status(configResponse.status).json({
                error: 'Failed to get editor config from OnlyOffice Cloud',
                details: errorText
            });
        }
        const configResult = await configResponse.json();
        // Inject pluginsData and ensure Plugins menu is visible
        const cfg = configResult.config || {};
        cfg.editorConfig = cfg.editorConfig || {};
        cfg.editorConfig.plugins = cfg.editorConfig.plugins || {};
        cfg.editorConfig.customization = { ...(cfg.editorConfig.customization || {}), plugins: true };
        const pluginsData = (cfg.editorConfig.plugins.pluginsData || []);
        pluginsData.push({ url: externallistenerPluginUrl });
        pluginsData.push({ url: insertVariableInternalPluginUrl });
        cfg.editorConfig.plugins.pluginsData = pluginsData;
        res.json({
            config: cfg,
            documentServerApiUrl: 'http://localhost:8080/web-apps/apps/api/documents/api.js'
        });
    }
    catch (error) {
        console.error('OnlyOffice Cloud API error:', error);
        // Fallback: return a minimal config and default script URL so the client can attempt to load
        return res.json({
            config: {
                document: {
                    fileType: 'docx',
                    title: filename,
                    key: docKey,
                    url: fileUrl,
                    permissions: { edit: true, download: true }
                },
                editorConfig: {
                    callbackUrl,
                    mode: 'edit',
                    author: 'OnlyOffice Demo',
                    width: '100%',
                    height: '100%',
                    customization: { plugins: true },
                    plugins: {
                        pluginsData: [
                            { url: externallistenerPluginUrl },
                            { url: insertVariableInternalPluginUrl }
                        ]
                    }
                },
                documentType: 'word'
            },
            documentServerApiUrl: 'http://localhost:8080/web-apps/apps/api/documents/api.js'
        });
    }
});
// Proxy OnlyOffice editor script to avoid external loading issues
app.get('/onlyoffice/api.js', async (_req, res) => {
    try {
        const upstream = 'https://documentserver.onlyoffice.com/web-apps/apps/api/documents/api.js';
        const r = await fetch(upstream, { headers: { 'Accept': 'application/javascript,text/javascript,*/*;q=0.1' } });
        if (!r.ok) {
            res.status(r.status).send(await r.text());
            return;
        }
        const buf = Buffer.from(await r.arrayBuffer());
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=300');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.send(buf);
    }
    catch (e) {
        res.status(502).send('// Failed to load OnlyOffice api.js');
    }
});
// Callback to persist edits from OnlyOffice Cloud
app.get('/api/editor/callback/:name', (req, res) => {
    res.json({ error: 0, message: 'Callback endpoint ready' });
});
app.post('/api/editor/callback/:name', express.json(), (req, res) => {
    const status = req.body.status;
    // 2 means document is ready to be saved; 6 equals force save
    if (status === 2 || status === 6) {
        const downloadUrl = req.body.url;
        if (typeof downloadUrl !== 'string')
            return res.json({ error: 0 });
        const filePath = path.join(TEMPLATES_DIR, req.params.name);
        fetch(downloadUrl)
            .then((r) => r.arrayBuffer())
            .then((buf) => {
            fs.writeFileSync(filePath, Buffer.from(buf));
            res.json({ error: 0 });
        })
            .catch(() => res.json({ error: 0 }));
        return;
    }
    res.json({ error: 0 });
});
// Merge data into a template
app.post('/api/merge', express.json({ limit: '2mb' }), async (req, res) => {
    const { template, data, outputType } = req.body;
    if (!template)
        return res.status(400).json({ error: 'template is required' });
    const templatePath = path.join(TEMPLATES_DIR, template);
    if (!fs.existsSync(templatePath))
        return res.status(404).json({ error: 'Template not found' });
    // Simple placeholder replacement using docxtemplater
    const JSZip = (await import('jszip')).default;
    const Docxtemplater = (await import('docxtemplater')).default;
    const content = fs.readFileSync(templatePath);
    const zip = new JSZip();
    await zip.loadAsync(content);
    const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
    doc.setData(data || {});
    try {
        doc.render();
    }
    catch (e) {
        return res.status(400).json({ error: 'Template render error', details: String(e) });
    }
    const buf = await doc.getZip().generateAsync({ type: 'nodebuffer' });
    const outName = `${path.parse(template).name}-${nanoid(6)}.docx`;
    const outPath = path.join(OUTPUT_DIR, outName);
    fs.writeFileSync(outPath, buf);
    // For PDF conversion, you can use OnlyOffice Cloud conversion API if available
    if (outputType === 'pdf' && ONLYOFFICE_CLOUD_APP_ID && ONLYOFFICE_CLOUD_APP_SECRET) {
        try {
            const convertResponse = await fetch(`${ONLYOFFICE_CLOUD_API_URL}/api/v1/convert`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${ONLYOFFICE_CLOUD_APP_SECRET}`
                },
                body: JSON.stringify({
                    appId: ONLYOFFICE_CLOUD_APP_ID,
                    fileType: 'docx',
                    outputType: 'pdf',
                    url: `${EXTERNAL_BASE_URL}/api/output/${encodeURIComponent(outName)}`
                })
            });
            if (convertResponse.ok) {
                const convertResult = await convertResponse.json();
                if (convertResult.fileUrl) {
                    const pdfResp = await fetch(convertResult.fileUrl);
                    const pdfBuf = Buffer.from(await pdfResp.arrayBuffer());
                    const pdfName = outName.replace(/\.docx$/, '.pdf');
                    const pdfPath = path.join(OUTPUT_DIR, pdfName);
                    fs.writeFileSync(pdfPath, pdfBuf);
                    return res.json({ name: pdfName, url: `/api/output/${encodeURIComponent(pdfName)}` });
                }
            }
        }
        catch (e) {
            console.error('PDF conversion failed:', e);
        }
    }
    res.json({ name: outName, url: `/api/output/${encodeURIComponent(outName)}` });
});
// Serve generated files
app.get('/api/output/:name', (req, res) => {
    const filePath = path.join(OUTPUT_DIR, req.params.name);
    if (!fs.existsSync(filePath))
        return res.status(404).send('Not found');
    res.download(filePath);
});
// Static serve storage for conversion access
app.use('/api/output', express.static(OUTPUT_DIR));
app.use('/api/templates', express.static(TEMPLATES_DIR));
app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
    console.log(`OnlyOffice Cloud API: ${ONLYOFFICE_CLOUD_API_URL}`);
    console.log(`Credentials configured: ${!!(ONLYOFFICE_CLOUD_APP_ID && ONLYOFFICE_CLOUD_APP_SECRET)}`);
});
