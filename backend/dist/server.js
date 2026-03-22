"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const zod_1 = require("zod");
const supabase_js_1 = require("@supabase/supabase-js");
const dotenv = __importStar(require("dotenv"));
const auth_1 = require("./middleware/auth");
dotenv.config();
const app = (0, express_1.default)();
const port = 3001;
app.use((0, cors_1.default)({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(express_1.default.json());
// simple request logger
app.use((req, res, next) => {
    console.log('INCOMING', req.method, req.url);
    next();
});
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnon = process.env.SUPABASE_ANON_KEY;
const supabaseService = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabasePublic = (0, supabase_js_1.createClient)(supabaseUrl, supabaseAnon);
const supabaseAdmin = (0, supabase_js_1.createClient)(supabaseUrl, supabaseService, {
    auth: { autoRefreshToken: false, persistSession: false }
});
// Schema for public leads
const publicLeadsSchema = zod_1.z.object({
    specialist_id: zod_1.z.string().uuid(),
    mh_segment_code: zod_1.z.string().optional(),
    contact_channel: zod_1.z.enum(['telegram', 'email', 'in_app', 'other']),
    contact_value: zod_1.z.string().min(1)
});
// POST /api/public/leads
app.post('/api/public/leads', async (req, res) => {
    try {
        const { specialist_id, mh_segment_code, contact_channel, contact_value } = publicLeadsSchema.parse(req.body);
        // Check specialist exists
        const { data: specialist } = await supabaseAdmin
            .from('specialists')
            .select('id')
            .eq('id', specialist_id)
            .single();
        if (!specialist) {
            return res.status(404).json({ error: 'Specialist not found' });
        }
        const { data, error } = await supabasePublic
            .from('leads')
            .insert({
            specialist_id,
            mh_segment_code,
            contact_channel,
            contact_value,
            status: 'new'
        })
            .select('id, status')
            .single();
        if (error)
            throw error;
        res.status(201).json(data);
    }
    catch (err) {
        if (err.name === 'ZodError') {
            return res.status(400).json({ error: 'Invalid input', details: err.errors });
        }
        console.error(err);
        res.status(500).json({ error: 'Internal error' });
    }
});
// Auth middleware routes
// GET /api/me
app.get('/api/me', auth_1.authenticate, async (req, res) => {
    try {
        const { specialistId } = req;
        const { data, error } = await supabasePublic
            .from('specialists')
            .select('*')
            .eq('id', specialistId)
            .single();
        if (error)
            throw error;
        res.json(data);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/leads
app.get('/api/leads', auth_1.authenticate, async (req, res) => {
    try {
        const { specialistId } = req;
        const status = req.query.status;
        let query = supabasePublic
            .from('leads')
            .select('*')
            .eq('specialist_id', specialistId)
            .order('created_at', { ascending: false });
        if (status) {
            query = query.eq('status', status);
        }
        const { data, error } = await query;
        if (error)
            throw error;
        res.json(data);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// PATCH /api/leads/:id
app.patch('/api/leads/:id', auth_1.authenticate, async (req, res) => {
    try {
        const { specialistId } = req;
        const id = req.params.id;
        const { status, client_id } = req.body;
        const { data, error } = await supabaseAdmin
            .from('leads')
            .update({
            status,
            client_id,
            updated_at: new Date().toISOString()
        })
            .eq('id', id)
            .eq('specialist_id', specialistId)
            .select()
            .single();
        if (error)
            throw error;
        res.json(data);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET /api/clients
app.get('/api/clients', auth_1.authenticate, async (req, res) => {
    const { specialistId } = req;
    const { data, error } = await supabasePublic
        .from('clients')
        .select('*')
        .eq('specialist_id', specialistId);
    if (error)
        throw error;
    res.json(data);
});
// POST /api/clients
app.post('/api/clients', auth_1.authenticate, async (req, res) => {
    try {
        const { specialistId } = req;
        const bodySchema = zod_1.z.object({
            display_name: zod_1.z.string(),
            contact_channel: zod_1.z.enum(['telegram', 'email', 'phone', 'other']),
            contact_value: zod_1.z.string(),
            status: zod_1.z.enum(['new', 'active', 'paused', 'closed']).default('active'),
            source: zod_1.z.enum(['manual', 'mental_helper', 'other']).default('manual')
        });
        const { display_name, contact_channel, contact_value, status, source } = bodySchema.parse(req.body);
        const { data, error } = await supabaseAdmin
            .from('clients')
            .insert({
            specialist_id: specialistId,
            display_name,
            contact_channel,
            contact_value,
            status,
            source
        })
            .select()
            .single();
        if (error)
            throw error;
        res.status(201).json(data);
    }
    catch (err) {
        if (err.name === 'ZodError')
            return res.status(400).json({ error: err.errors });
        res.status(500).json({ error: err.message });
    }
});
// GET /api/sessions
app.get('/api/sessions', auth_1.authenticate, async (req, res) => {
    const { specialistId } = req;
    const from = req.query.from;
    const to = req.query.to;
    const client_id = req.query.client_id;
    let query = supabasePublic
        .from('sessions')
        .select('*, clients!inner(*)')
        .eq('clients.specialist_id', specialistId); // Join to filter
    if (client_id)
        query = query.eq('client_id', client_id);
    if (from && to)
        query = query.gte('start_time', from).lte('start_time', to);
    const { data, error } = await query.order('start_time');
    if (error)
        throw error;
    res.json(data);
});
// POST /api/sessions
app.post('/api/sessions', auth_1.authenticate, async (req, res) => {
    try {
        const { specialistId } = req;
        const bodySchema = zod_1.z.object({
            client_id: zod_1.z.string().uuid(),
            start_time: zod_1.z.string(),
            duration_minutes: zod_1.z.number().default(60),
            format: zod_1.z.enum(['online', 'offline']),
            status: zod_1.z.enum(['scheduled', 'done', 'no_show', 'cancelled']).default('scheduled'),
            short_summary: zod_1.z.string().optional(),
            price: zod_1.z.number().optional(),
            is_paid: zod_1.z.boolean().default(false)
        });
        const body = bodySchema.parse(req.body);
        // Check client belongs to specialist
        const { data: client } = await supabaseAdmin
            .from('clients')
            .select('id')
            .eq('id', body.client_id)
            .eq('specialist_id', specialistId)
            .single();
        if (!client) {
            return res.status(404).json({ error: 'Client not found or not yours' });
        }
        const { data, error } = await supabaseAdmin
            .from('sessions')
            .insert(body)
            .select()
            .single();
        if (error)
            throw error;
        res.status(201).json(data);
    }
    catch (err) {
        if (err.name === 'ZodError')
            return res.status(400).json({ error: err.errors });
        res.status(500).json({ error: err.message });
    }
});
// GET /api/funnel/summary (RPC вариант)
app.get('/api/funnel/summary', auth_1.authenticate, async (req, res) => {
    const { specialistId } = req;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabasePublic
        .rpc('funnel_summary', { specialist_id_param: specialistId, since_date: thirtyDaysAgo }); // Use RPC or count queries
    if (error)
        throw error;
    res.json(data || {
        new: 0,
        contacted: 0,
        booked: 0,
        no_response: 0,
        declined: 0
    });
});
app.listen(port, () => {
    console.log(`Mini-CRM Backend running on http://localhost:${port}`);
});
// Note: For funnel, create Postgres function or aggregate in code.
// For prototype, implement aggregate:
app.get('/api/funnel/summary', auth_1.authenticate, async (req, res) => {
    const { specialistId } = req;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const statuses = ['new', 'contacted', 'booked', 'no_response', 'declined'];
    const summary = {
        new: 0,
        contacted: 0,
        booked: 0,
        no_response: 0,
        declined: 0
    };
    for (const status of statuses) {
        const { count, error } = await supabasePublic
            .from('leads')
            .select('*', { count: 'exact', head: true })
            .eq('specialist_id', specialistId)
            .eq('status', status)
            .gte('created_at', thirtyDaysAgo);
        if (!error)
            summary[status] = count || 0;
    }
    res.json(summary);
});
