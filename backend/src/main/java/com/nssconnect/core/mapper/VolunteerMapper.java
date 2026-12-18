package com.nssconnect.core.mapper;

import com.nssconnect.core.entity.User;
import com.nssconnect.core.entity.StudentProfile;
import com.nssconnect.core.dto.request.RegisterRequestDto;
import com.nssconnect.core.dto.response.VolunteerProfileResponseDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface VolunteerMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "passwordHash", ignore = true) // Encrypted downstream inside the application service layer
    @Mapping(target = "role", constant = "VOLUNTEER") // public sign-ups never choose their own role
    @Mapping(target = "isActive", constant = "true")
    @Mapping(target = "isVerified", constant = "false")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    User toUserEntity(RegisterRequestDto dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)       // Linked explicitly via structural entity bindings inside services
    @Mapping(target = "department", ignore = true) // Fetched and set via Repository references during mapping tasks
    @Mapping(target = "totalHoursAccumulated", ignore = true)
    @Mapping(target = "totalPointsAccumulated", ignore = true)
    @Mapping(target = "profilePictureUrl", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    StudentProfile toStudentProfileEntity(RegisterRequestDto dto);

    @Mapping(source = "id", target = "studentId")
    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "user.email", target = "email")
    @Mapping(source = "user.role", target = "role")
    @Mapping(source = "user.isActive", target = "isActive")
    @Mapping(source = "user.isVerified", target = "isVerified")
    @Mapping(source = "department.id", target = "departmentId")
    @Mapping(source = "department.name", target = "departmentName")
    @Mapping(source = "department.code", target = "departmentCode")
    VolunteerProfileResponseDto toResponseDto(StudentProfile profile);
}