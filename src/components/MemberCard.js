import React from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Badge } from 'react-bootstrap';

const MemberCard = ({ member, onDelete }) => {
  const birthYear = new Date(member.birthDate).getFullYear();
  const deathYear = member.deathDate ? new Date(member.deathDate).getFullYear() : null;
  
  // Default placeholder image if no avatar is available
  const avatarUrl = member.avatarUrl || 'https://via.placeholder.com/150?text=' + member.name.charAt(0);
  
  // Calculate age (current or at death)
  const calculateAge = () => {
    const birthDate = new Date(member.birthDate);
    const endDate = member.deathDate ? new Date(member.deathDate) : new Date();
    let age = endDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = endDate.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };
  
  return (
    <Card className="mb-4 member-card">
      <Card.Body className="p-0">
        <div className="position-relative">
          <div 
            className="card-header-bg" 
            style={{ 
              height: '80px', 
              backgroundColor: '#EEF2FF',
              borderTopLeftRadius: '12px',
              borderTopRightRadius: '12px'
            }}
          ></div>
          <div className="d-flex align-items-end px-3" style={{ marginTop: '-40px' }}>
            <div className="flex-shrink-0">
              <img 
                src={avatarUrl} 
                alt={member.name} 
                style={{ 
                  width: '80px', 
                  height: '80px', 
                  objectFit: 'cover', 
                  borderRadius: '50%',
                  border: '4px solid white',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }} 
              />
            </div>
            <div className="flex-grow-1 ms-3 pt-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <h5 className="mb-0 fw-bold">{member.name}</h5>
                <Badge bg="light" text="dark" className="age-badge">
                  {calculateAge()} years
                </Badge>
              </div>
              <Card.Subtitle className="mb-3 text-muted small">
                <i className="far fa-calendar-alt me-1"></i>
                {birthYear} {deathYear ? `- ${deathYear}` : ''}
              </Card.Subtitle>
            </div>
          </div>
        </div>
        
        <div className="px-3 pb-3 pt-2">
          {member.children && member.children.length > 0 && (
            <p className="small mb-3">
              <i className="fas fa-child me-1"></i>
              <span className="text-muted">Children:</span> {member.children.length}
            </p>
          )}
          
          <div className="d-flex mt-3">
            <Link to={`/member/${member.id}`} className="btn btn-sm btn-primary me-2 flex-grow-1">
              <i className="fas fa-eye me-1"></i> View
            </Link>
            <Link to={`/edit/${member.id}`} className="btn btn-sm btn-secondary me-2">
              <i className="fas fa-edit"></i>
            </Link>
            <Button variant="danger" size="sm" onClick={() => onDelete(member.id)}>
              <i className="fas fa-trash-alt"></i>
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default MemberCard;
