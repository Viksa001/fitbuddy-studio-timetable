package com.example.project.Service;

import com.example.project.Entity.FitnessClass;
import com.example.project.Entity.Instructor;
import com.example.project.Entity.Room;
import com.example.project.Repository.FitnessClassRepository;
import com.example.project.Repository.InstructorRepository;
import com.example.project.Repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import com.example.project.Exceptions.BadRequestException;
import com.example.project.Exceptions.ConflictException;
import com.example.project.Exceptions.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class FitnessClassService {

    @Autowired
    FitnessClassRepository fitnessClassRepository;

    @Autowired
    RoomRepository roomRepository;

    @Autowired
    InstructorRepository instructorRepository;


    public FitnessClass createClass(FitnessClass fitnessClass){
        // A new class is only a name and a year. Ignore any id or slot sent by the client,
        // otherwise save() would overwrite an existing class with the same id.
        fitnessClass.setFitnessClassId(null);
        fitnessClass.setDayOfWeek(null);
        fitnessClass.setStartTime(null);
        fitnessClass.setDurationMinutes(0);
        fitnessClass.setRoom(null);
        fitnessClass.setInstructor(null);
        fitnessClass.setDeleted(false);
        return fitnessClassRepository.save(fitnessClass);
    }

    public FitnessClass scheduleClass(Long classId, DayOfWeek dayOfWeek, LocalTime startTime, int duration, Long roomId, Long instructorId){
        if (dayOfWeek == null || startTime == null || roomId == null || instructorId == null) {
            throw new BadRequestException("Day, start time, room and instructor are required");
        }
        if (duration < 30 || duration > 90) {
            throw new BadRequestException("Duration must be between 30 and 90 minutes");
        }

        FitnessClass fitnessClass = fitnessClassRepository.findById(classId).orElseThrow(() -> new ResourceNotFoundException("Class not found!"));
        Room room = roomRepository.findById(roomId).orElseThrow(() -> new ResourceNotFoundException("Room not found!"));
        Instructor instructor = instructorRepository.findById(instructorId).orElseThrow(() -> new ResourceNotFoundException("Instructor not found!"));

        boolean slotTaken = fitnessClassRepository.existsByRoomAndDayOfWeekAndStartTimeAndDeletedFalseAndFitnessClassIdNot(
                room, dayOfWeek, startTime, classId);

        if (slotTaken){
            throw new ConflictException("The slot is already taken!");
        }

        fitnessClass.setDayOfWeek(dayOfWeek);
        fitnessClass.setStartTime(startTime);
        fitnessClass.setDurationMinutes(duration);
        fitnessClass.setRoom(room);
        fitnessClass.setInstructor(instructor);
        // Booking a removed class puts it back on the timetable.
        fitnessClass.setDeleted(false);

        return fitnessClassRepository.save(fitnessClass);
    }

    public Page<FitnessClass> retrieveClass (Long FitnessClassId, Pageable pageable){
        FitnessClass fitnessClass = fitnessClassRepository.findById(FitnessClassId).orElseThrow(() -> new ResourceNotFoundException("Class not found!"));
        return fitnessClassRepository.findByName(fitnessClass.getName(), pageable);
    }

    public Page<FitnessClass> getSchedule(Pageable pageable){
        return fitnessClassRepository.findByDeletedFalseAndRoomIsNotNull(pageable);
    }

    public void softDelete (Long id){
        FitnessClass fitnessClass = fitnessClassRepository.findById(id).orElseThrow(()-> new ResourceNotFoundException("Class not found!"));
        fitnessClass.setDeleted(true);
        fitnessClassRepository.save(fitnessClass);
    }


    public List<Room> getBusiestRooms() {
        List<FitnessClass> classes = fitnessClassRepository.findByDeletedFalseAndRoomIsNotNull();

        Map<Room, Integer> roomMinutes = new HashMap<>();

        for (FitnessClass fc : classes) {
            Room room = fc.getRoom();
            int current = roomMinutes.getOrDefault(room, 0);
            roomMinutes.put(room, current + fc.getDurationMinutes());
        }

        List<Room> rooms = new ArrayList<>(roomMinutes.keySet());
        rooms.sort((a, b) -> roomMinutes.get(b) - roomMinutes.get(a));

        for (Room room : rooms) {
            room.setTotalMinutes(roomMinutes.get(room));
        }

        return rooms;
    }

    public List<FitnessClass> getClassesByYear(int year){
        List<FitnessClass> fitnessClass = fitnessClassRepository.findByYear(year);
        return  fitnessClass;
    }

}
