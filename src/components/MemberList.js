import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import MemberCard from './MemberCard';

const MemberList = ({ members, onDelete }) => {
  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <h1>Family Members</h1>
        </Col>
        <Col className="text-end">
          <Link to="/add" className="btn btn-success">
            Add New Member
          </Link>
        </Col>
      </Row>
      
      {members.length === 0 ? (
        <div className="text-center py-5">
          <h3>No family members found</h3>
          <p>Click the 'Add New Member' button to get started</p>
        </div>
      ) : (
        members.map(member => (
          <MemberCard 
            key={member.id} 
            member={member} 
            onDelete={onDelete}
          />
        ))
      )}
    </Container>
  );
};

export default MemberList;
