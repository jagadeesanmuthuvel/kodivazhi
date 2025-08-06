import React, { useState } from 'react';
import { Container, Row, Col, Button, InputGroup, FormControl, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import MemberCard from './MemberCard';

const MemberList = ({ members, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  
  // Filter members based on search term and filter type
  const filteredMembers = members.filter(member => {
    const nameMatch = member.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'all') return nameMatch;
    if (filterType === 'parents' && member.children.length > 0) return nameMatch;
    if (filterType === 'children' && member.parents.length > 0) return nameMatch;
    
    return false;
  });
  
  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">
          <i className="fas fa-users me-2" style={{ color: '#5D69DB' }}></i>
          Family Members
        </h1>
        <Link to="/add" className="btn btn-primary">
          <i className="fas fa-user-plus me-1"></i>
          Add New Member
        </Link>
      </div>
      
      <div className="card mb-4">
        <div className="card-body bg-white p-3">
          <Row className="g-2 align-items-center">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <i className="fas fa-search"></i>
                </InputGroup.Text>
                <FormControl
                  placeholder="Search by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <Button 
                    variant="outline-secondary" 
                    onClick={() => setSearchTerm('')}
                  >
                    <i className="fas fa-times"></i>
                  </Button>
                )}
              </InputGroup>
            </Col>
            <Col md={6} className="d-flex justify-content-md-end mt-3 mt-md-0">
              <div className="filter-buttons">
                <Button 
                  variant={filterType === 'all' ? 'primary' : 'outline-secondary'} 
                  className="me-2"
                  onClick={() => setFilterType('all')}
                >
                  All
                </Button>
                <Button 
                  variant={filterType === 'parents' ? 'primary' : 'outline-secondary'} 
                  className="me-2"
                  onClick={() => setFilterType('parents')}
                >
                  Parents
                </Button>
                <Button 
                  variant={filterType === 'children' ? 'primary' : 'outline-secondary'} 
                  onClick={() => setFilterType('children')}
                >
                  Children
                </Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
      
      {filteredMembers.length === 0 ? (
        <div className="text-center py-5 card">
          <div className="card-body">
            <div className="empty-icon mb-3">
              <i className="fas fa-user-slash" style={{ fontSize: '3rem', color: '#5D69DB', opacity: 0.4 }}></i>
            </div>
            <h3>No family members found</h3>
            {searchTerm ? (
              <p className="text-muted">No results match your search criteria</p>
            ) : (
              <p className="text-muted">Click the 'Add New Member' button to get started</p>
            )}
            {searchTerm && (
              <Button 
                variant="outline-secondary" 
                onClick={() => setSearchTerm('')}
                className="mt-2"
              >
                Clear Search
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <p className="mb-3">
            <Badge bg="light" text="dark" className="p-2">
              <i className="fas fa-info-circle me-1"></i>
              Showing {filteredMembers.length} of {members.length} members
            </Badge>
          </p>
          
          <div className="member-list">
            {filteredMembers.map(member => (
              <MemberCard 
                key={member.id} 
                member={member} 
                onDelete={onDelete}
              />
            ))}
          </div>
        </>
      )}
    </Container>
  );
};

export default MemberList;
