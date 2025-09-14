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
    const pluginUrl = `${EXTERNAL_BASE_URL}/plugins/helloworld/config.json`;
    // If credentials are missing, skip cloud calls and return local config with plugin (menu visible)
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
                        pluginsData: [{ url: pluginUrl }]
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
        pluginsData.push({ url: pluginUrl });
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
                        pluginsData: [{ url: pluginUrl }]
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
