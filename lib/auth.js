import { jwtDecode } from 'jwt-decode';

export function decodeToken(token) {
  try {
    return jwtDecode(token);
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
}

export function getEmployeeData(token) {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.Employee) {
    return null;
  }

  try {
    // Employee field is a JSON string, so we need to parse it
    const employeeData = JSON.parse(decoded.Employee);
    return employeeData;
  } catch (error) {
    console.error('Failed to parse Employee data:', error);
    return null;
  }
}

export function getUserRights(token) {
  const employeeData = getEmployeeData(token);
  if (!employeeData || !employeeData.Rights) {
    return [];
  }

  // Parse comma-separated rights string
  return employeeData.Rights.split(',')
    .map(right => right.trim())
    .filter(right => right.length > 0);
}

export function hasPermission(token, permission) {
  const rights = getUserRights(token);
  return rights.includes(permission);
}

export function isTokenExpired(token) {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) {
    return true;
  }

  const currentTime = Math.floor(Date.now() / 1000);
  return decoded.exp < currentTime;
}

export function getTokenInfo(token) {
  const decoded = decodeToken(token);
  if (!decoded) {
    return null;
  }

  const employeeData = getEmployeeData(token);
  const rights = getUserRights(token);

  return {
    decoded,
    employee: employeeData,
    rights,
    userType: decoded.UserType,
    userName: employeeData?.UserName,
    nickName: employeeData?.NickName,
    userId: employeeData?.UserId,
    isExpired: isTokenExpired(token),
  };
}

