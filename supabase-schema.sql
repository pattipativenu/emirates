-- Emirates PulseOps Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Operational Health Table
CREATE TABLE operational_health (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    on_time_performance DECIMAL(5,2) NOT NULL DEFAULT 0,
    operational_health DECIMAL(5,2) NOT NULL DEFAULT 0,
    crew_coverage DECIMAL(5,2) NOT NULL DEFAULT 0,
    avg_turnaround INTEGER NOT NULL DEFAULT 0, -- in minutes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts Table
CREATE TABLE alerts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('Low', 'Medium', 'High')) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('Open', 'Acknowledged', 'Resolved')) DEFAULT 'Open',
    description TEXT NOT NULL,
    route VARCHAR(100),
    station VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crew Members Table
CREATE TABLE crew_members (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    position VARCHAR(100) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('Available', 'On Duty', 'Rest', 'Unavailable')) DEFAULT 'Available',
    fatigue_level INTEGER CHECK (fatigue_level >= 0 AND fatigue_level <= 100) DEFAULT 0,
    next_duty TIMESTAMP WITH TIME ZONE,
    rest_compliance BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Aircraft Table
CREATE TABLE aircraft (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    registration VARCHAR(20) UNIQUE NOT NULL,
    model VARCHAR(100) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('In Flight', 'On Ground', 'Maintenance', 'Out of Service')) DEFAULT 'On Ground',
    location VARCHAR(255) NOT NULL,
    next_maintenance TIMESTAMP WITH TIME ZONE,
    flight_hours DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_severity ON alerts(severity);
CREATE INDEX idx_crew_status ON crew_members(status);
CREATE INDEX idx_aircraft_status ON aircraft(status);
CREATE INDEX idx_operational_health_created_at ON operational_health(created_at DESC);

-- Insert sample data
INSERT INTO operational_health (on_time_performance, operational_health, crew_coverage, avg_turnaround) 
VALUES (94.2, 87.5, 98.1, 42);

INSERT INTO alerts (title, type, severity, description, route, station) VALUES
('Crew Fatigue Alert', 'Crew', 'High', 'Pilot fatigue detected on Flight EK205', 'EK205', 'DXB'),
('Aircraft Maintenance', 'Aircraft', 'Medium', 'Scheduled maintenance due for A6-EUA', NULL, 'DXB'),
('Weather Delay', 'Weather', 'Low', 'Minor weather delays expected', NULL, 'LHR'),
('Gate Congestion', 'Ground', 'Medium', 'Gate congestion at Terminal 3', NULL, 'DXB');

INSERT INTO crew_members (name, position, status, fatigue_level, next_duty, rest_compliance) VALUES
('John Smith', 'Captain', 'Available', 15, NOW() + INTERVAL '8 hours', true),
('Sarah Johnson', 'First Officer', 'On Duty', 45, NOW() + INTERVAL '12 hours', true),
('Mike Wilson', 'Flight Attendant', 'Rest', 80, NOW() + INTERVAL '10 hours', false),
('Emma Davis', 'Captain', 'Available', 20, NOW() + INTERVAL '6 hours', true);

INSERT INTO aircraft (registration, model, status, location, next_maintenance, flight_hours) VALUES
('A6-EUA', 'Airbus A380-800', 'On Ground', 'Dubai International (DXB)', NOW() + INTERVAL '30 days', 12450.5),
('A6-EVA', 'Boeing 777-300ER', 'In Flight', 'En route to London', NOW() + INTERVAL '45 days', 8920.3),
('A6-EWA', 'Boeing 787-9', 'Maintenance', 'Dubai International (DXB)', NOW() + INTERVAL '7 days', 5630.8),
('A6-EXA', 'Airbus A350-900', 'On Ground', 'Dubai International (DXB)', NOW() + INTERVAL '60 days', 3240.2);

-- Enable Row Level Security (RLS)
ALTER TABLE operational_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crew_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE aircraft ENABLE ROW LEVEL SECURITY;

-- Create policies (adjust based on your authentication needs)
-- For now, allow all operations (you should restrict this in production)
CREATE POLICY "Allow all operations on operational_health" ON operational_health FOR ALL USING (true);
CREATE POLICY "Allow all operations on alerts" ON alerts FOR ALL USING (true);
CREATE POLICY "Allow all operations on crew_members" ON crew_members FOR ALL USING (true);
CREATE POLICY "Allow all operations on aircraft" ON aircraft FOR ALL USING (true);

-- Create functions for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for automatic updated_at timestamps
CREATE TRIGGER update_operational_health_updated_at BEFORE UPDATE ON operational_health FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_alerts_updated_at BEFORE UPDATE ON alerts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_crew_members_updated_at BEFORE UPDATE ON crew_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_aircraft_updated_at BEFORE UPDATE ON aircraft FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();