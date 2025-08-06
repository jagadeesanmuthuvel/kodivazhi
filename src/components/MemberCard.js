import React from 'react';
import { Link } from 'react-router-dom';
import { Card, Button } from 'react-bootstrap';

const MemberCard = ({ member, onDelete }) => {
  const birthYear = new Date(member.birthDate).getFullYear();
  const deathYear = member.deathDate ? new Date(member.deathDate).getFullYear() : null;
  
  return (
    <Card className="mb-3">
      <Card.Body>
        <div className="d-flex">
          <div className="flex-shrink-0">
            <img src={member.avatarUrl} alt={member.name} style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '50%' }} />
          </div>
          <div className="flex-grow-1 ms-3">
            <Card.Title>{member.name}</Card.Title>
            <Card.Subtitle className="mb-2 text-muted">
              {birthYear} {deathYear ? `- ${deathYear}` : ''}
            </Card.Subtitle>
            <div className="mt-2">
              <Link to={`/member/${member.id}`} className="btn btn-sm btn-primary me-2">View Details</Link>
              <Link to={`/edit/${member.id}`} className="btn btn-sm btn-secondary me-2">Edit</Link>
              <Button variant="danger" size="sm" onClick={() => onDelete(member.id)}>Remove</Button>
            </div>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default MemberCard;
