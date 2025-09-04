-- Insert sample land titles for testing
INSERT INTO land_titles (
  title_number, property_address, legal_description, current_owner, previous_owner,
  property_type, lot_size, assessed_value, tax_year, county, state, zip_code,
  deed_date, recording_date, recording_number, notary_name, status
) VALUES 
(
  'TN-2024-001234', '123 Main Street, Springfield, IL 62701',
  'Lot 15, Block 3, Springfield Subdivision, as recorded in Plat Book 45, Page 67',
  'John Smith', 'Mary Johnson', 'residential', 0.25, 185000.00, 2024,
  'Sangamon', 'Illinois', '62701', '2024-03-15', '2024-03-18', 'REC-2024-001234',
  'Sarah Wilson', 'active'
),
(
  'TN-2024-001235', '456 Oak Avenue, Springfield, IL 62702',
  'Lot 8, Block 12, Oak Grove Subdivision, as recorded in Plat Book 52, Page 23',
  'Jane Doe', 'Robert Brown', 'residential', 0.33, 225000.00, 2024,
  'Sangamon', 'Illinois', '62702', '2024-02-28', '2024-03-02', 'REC-2024-001235',
  'Michael Davis', 'active'
),
(
  'TN-2024-001236', '789 Pine Street, Springfield, IL 62703',
  'Lot 22, Block 7, Pine Valley Subdivision, as recorded in Plat Book 48, Page 89',
  'Robert Johnson', 'Lisa Anderson', 'residential', 0.28, 195000.00, 2024,
  'Sangamon', 'Illinois', '62703', '2024-01-20', '2024-01-25', 'REC-2024-001236',
  'Jennifer Lee', 'active'
),
(
  'TN-2024-001237', '321 Commercial Drive, Springfield, IL 62704',
  'Parcel A, Commercial District 5, as recorded in Plat Book 55, Page 12',
  'Springfield Business LLC', 'Downtown Properties Inc', 'commercial', 1.50, 750000.00, 2024,
  'Sangamon', 'Illinois', '62704', '2024-04-10', '2024-04-15', 'REC-2024-001237',
  'Thomas Clark', 'active'
),
(
  'TN-2023-005678', '555 Disputed Lane, Springfield, IL 62705',
  'Lot 5, Block 1, Disputed Acres Subdivision, as recorded in Plat Book 40, Page 15',
  'Disputed Owner', 'Previous Owner', 'residential', 0.40, 165000.00, 2023,
  'Sangamon', 'Illinois', '62705', '2023-08-15', '2023-08-20', 'REC-2023-005678',
  'Nancy White', 'disputed'
);

-- Insert sample verification requests
INSERT INTO verification_requests (
  user_id, title_id, request_type, status, priority, ai_confidence_score, fraud_risk_score,
  verification_result, flags, notes
) VALUES 
(
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM land_titles WHERE title_number = 'TN-2024-001234'),
  'full_verification', 'completed', 'normal', 95.5, 12.3,
  '{"ownership_verified": true, "liens_found": false, "tax_status": "current", "fraud_indicators": []}',
  '[]',
  'Standard verification completed successfully'
),
(
  (SELECT id FROM auth.users LIMIT 1),
  (SELECT id FROM land_titles WHERE title_number = 'TN-2023-005678'),
  'fraud_assessment', 'completed', 'high', 78.2, 85.7,
  '{"ownership_verified": false, "liens_found": true, "tax_status": "delinquent", "fraud_indicators": ["ownership_dispute", "tax_delinquency"]}',
  '["ownership_dispute", "high_fraud_risk"]',
  'Multiple red flags detected - requires manual review'
);
