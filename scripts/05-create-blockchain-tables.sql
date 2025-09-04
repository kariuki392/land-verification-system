-- Create blockchain_records table for immutable verification records
CREATE TABLE IF NOT EXISTS blockchain_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  verification_request_id UUID REFERENCES verification_requests(id) ON DELETE CASCADE,
  title_id UUID REFERENCES land_titles(id) ON DELETE CASCADE,
  block_hash TEXT UNIQUE NOT NULL,
  transaction_hash TEXT UNIQUE NOT NULL,
  previous_block_hash TEXT,
  merkle_root TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  block_number BIGINT NOT NULL,
  verification_data JSONB NOT NULL,
  digital_signature TEXT NOT NULL,
  consensus_proof TEXT NOT NULL,
  gas_used INTEGER DEFAULT 21000,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create blockchain_transactions table for detailed transaction tracking
CREATE TABLE IF NOT EXISTS blockchain_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  blockchain_record_id UUID REFERENCES blockchain_records(id) ON DELETE CASCADE,
  transaction_type TEXT CHECK (transaction_type IN ('verification_record', 'ownership_transfer', 'lien_record', 'dispute_resolution')),
  from_address TEXT NOT NULL,
  to_address TEXT NOT NULL,
  data_hash TEXT NOT NULL,
  nonce BIGINT NOT NULL,
  gas_price BIGINT DEFAULT 20000000000, -- 20 gwei
  gas_limit BIGINT DEFAULT 21000,
  value BIGINT DEFAULT 0,
  input_data JSONB,
  transaction_fee DECIMAL(18,8) DEFAULT 0.0004,
  confirmations INTEGER DEFAULT 12,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create document_hashes table for file integrity verification
CREATE TABLE IF NOT EXISTS document_hashes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  blockchain_record_id UUID REFERENCES blockchain_records(id) ON DELETE CASCADE,
  file_hash TEXT NOT NULL,
  hash_algorithm TEXT DEFAULT 'SHA-256',
  merkle_proof TEXT[],
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  verified BOOLEAN DEFAULT true
);

-- Enable RLS
ALTER TABLE blockchain_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_hashes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for blockchain_records (public read for transparency)
CREATE POLICY "Anyone can view blockchain records" ON blockchain_records
  FOR SELECT USING (true);

CREATE POLICY "System can insert blockchain records" ON blockchain_records
  FOR INSERT WITH CHECK (true);

-- RLS Policies for blockchain_transactions (public read for transparency)
CREATE POLICY "Anyone can view blockchain transactions" ON blockchain_transactions
  FOR SELECT USING (true);

CREATE POLICY "System can insert blockchain transactions" ON blockchain_transactions
  FOR INSERT WITH CHECK (true);

-- RLS Policies for document_hashes
CREATE POLICY "Users can view document hashes for their documents" ON document_hashes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM documents d
      WHERE d.id = document_id AND d.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role IN ('admin', 'lawyer', 'bank_officer')
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_blockchain_records_block_number ON blockchain_records(block_number DESC);
CREATE INDEX IF NOT EXISTS idx_blockchain_records_timestamp ON blockchain_records(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_blockchain_records_verification_request ON blockchain_records(verification_request_id);
CREATE INDEX IF NOT EXISTS idx_blockchain_records_title_id ON blockchain_records(title_id);
CREATE INDEX IF NOT EXISTS idx_blockchain_records_block_hash ON blockchain_records(block_hash);
CREATE INDEX IF NOT EXISTS idx_blockchain_records_transaction_hash ON blockchain_records(transaction_hash);

CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_record_id ON blockchain_transactions(blockchain_record_id);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_type ON blockchain_transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_timestamp ON blockchain_transactions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_document_hashes_document_id ON document_hashes(document_id);
CREATE INDEX IF NOT EXISTS idx_document_hashes_blockchain_record ON document_hashes(blockchain_record_id);
CREATE INDEX IF NOT EXISTS idx_document_hashes_file_hash ON document_hashes(file_hash);

-- Create sequence for block numbers
CREATE SEQUENCE IF NOT EXISTS blockchain_block_sequence START 1;
