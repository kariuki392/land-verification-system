-- Create land_titles table for storing property information
CREATE TABLE IF NOT EXISTS land_titles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title_number TEXT UNIQUE NOT NULL,
  property_address TEXT NOT NULL,
  legal_description TEXT,
  current_owner TEXT NOT NULL,
  previous_owner TEXT,
  property_type TEXT CHECK (property_type IN ('residential', 'commercial', 'industrial', 'agricultural', 'vacant_land')),
  lot_size DECIMAL(10,2),
  lot_size_unit TEXT DEFAULT 'acres',
  assessed_value DECIMAL(12,2),
  tax_year INTEGER,
  county TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  deed_date DATE,
  recording_date DATE,
  recording_number TEXT,
  notary_name TEXT,
  survey_date DATE,
  surveyor_name TEXT,
  easements TEXT,
  liens TEXT,
  encumbrances TEXT,
  zoning TEXT,
  flood_zone TEXT,
  tax_status TEXT DEFAULT 'current' CHECK (tax_status IN ('current', 'delinquent', 'exempt')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'disputed', 'pending')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create verification_requests table
CREATE TABLE IF NOT EXISTS verification_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title_id UUID REFERENCES land_titles(id) ON DELETE CASCADE,
  request_type TEXT CHECK (request_type IN ('ownership_verification', 'lien_check', 'fraud_assessment', 'full_verification')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed', 'cancelled')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  ai_confidence_score DECIMAL(5,2),
  fraud_risk_score DECIMAL(5,2),
  verification_result JSONB,
  flags JSONB DEFAULT '[]',
  notes TEXT,
  assigned_to UUID REFERENCES auth.users(id),
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create fraud_assessments table
CREATE TABLE IF NOT EXISTS fraud_assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  verification_request_id UUID REFERENCES verification_requests(id) ON DELETE CASCADE,
  title_id UUID REFERENCES land_titles(id) ON DELETE CASCADE,
  risk_score DECIMAL(5,2) NOT NULL,
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  risk_factors JSONB DEFAULT '[]',
  ai_analysis JSONB,
  red_flags JSONB DEFAULT '[]',
  recommendations TEXT,
  confidence_level DECIMAL(5,2),
  assessed_by TEXT DEFAULT 'AI_SYSTEM',
  assessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create audit_logs table for tracking all changes
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values JSONB,
  new_values JSONB,
  user_id UUID REFERENCES auth.users(id),
  ip_address INET,
  user_agent TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE land_titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE fraud_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for land_titles (public read, admin write)
CREATE POLICY "Anyone can view land titles" ON land_titles
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage land titles" ON land_titles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for verification_requests
CREATE POLICY "Users can view own verification requests" ON verification_requests
  FOR SELECT USING (
    auth.uid() = user_id OR 
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role IN ('admin', 'lawyer', 'bank_officer')
    )
  );

CREATE POLICY "Users can create verification requests" ON verification_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins and assigned users can update requests" ON verification_requests
  FOR UPDATE USING (
    auth.uid() = user_id OR 
    auth.uid() = assigned_to OR
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for fraud_assessments
CREATE POLICY "Users can view fraud assessments for their requests" ON fraud_assessments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM verification_requests vr
      WHERE vr.id = verification_request_id AND vr.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role IN ('admin', 'lawyer', 'bank_officer')
    )
  );

-- RLS Policies for audit_logs (admin only)
CREATE POLICY "Admins can view audit logs" ON audit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_land_titles_title_number ON land_titles(title_number);
CREATE INDEX IF NOT EXISTS idx_land_titles_owner ON land_titles(current_owner);
CREATE INDEX IF NOT EXISTS idx_land_titles_address ON land_titles(property_address);
CREATE INDEX IF NOT EXISTS idx_land_titles_county_state ON land_titles(county, state);
CREATE INDEX IF NOT EXISTS idx_land_titles_status ON land_titles(status);

CREATE INDEX IF NOT EXISTS idx_verification_requests_user_id ON verification_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_requests_title_id ON verification_requests(title_id);
CREATE INDEX IF NOT EXISTS idx_verification_requests_status ON verification_requests(status);
CREATE INDEX IF NOT EXISTS idx_verification_requests_created_at ON verification_requests(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_fraud_assessments_request_id ON fraud_assessments(verification_request_id);
CREATE INDEX IF NOT EXISTS idx_fraud_assessments_risk_level ON fraud_assessments(risk_level);

CREATE INDEX IF NOT EXISTS idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- Create full-text search index for land titles
CREATE INDEX IF NOT EXISTS idx_land_titles_search ON land_titles 
USING gin(to_tsvector('english', title_number || ' ' || property_address || ' ' || current_owner));
