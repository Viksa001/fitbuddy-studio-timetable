package com.example.project.Config;

import com.example.project.Auth.AppUser;
import com.example.project.Auth.AppUserRepository;
import com.example.project.Auth.Role;
import com.example.project.Entity.FitnessClass;
import com.example.project.Entity.Instructor;
import com.example.project.Entity.Room;
import com.example.project.Repository.FitnessClassRepository;
import com.example.project.Repository.InstructorRepository;
import com.example.project.Repository.RoomRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

// Runs once at startup. On an empty database it creates a studio week (rooms, instructors,
// classes) and two demo accounts, so the deployed app has data to show. Turn it off with
// SEED_DEMO_DATA=false. The account passwords come from MANAGER_PASSWORD and INSTRUCTOR_PASSWORD.
@Component
public class DataSeeder implements CommandLineRunner {

    private final RoomRepository rooms;
    private final InstructorRepository instructors;
    private final FitnessClassRepository classes;
    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedDemoData;
    private final String managerPassword;
    private final String instructorPassword;

    public DataSeeder(RoomRepository rooms, InstructorRepository instructors, FitnessClassRepository classes,
                      AppUserRepository users, PasswordEncoder passwordEncoder,
                      @Value("${app.seed.demo-data}") boolean seedDemoData,
                      @Value("${app.seed.manager-password}") String managerPassword,
                      @Value("${app.seed.instructor-password}") String instructorPassword) {
        this.rooms = rooms;
        this.instructors = instructors;
        this.classes = classes;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.seedDemoData = seedDemoData;
        this.managerPassword = managerPassword;
        this.instructorPassword = instructorPassword;
    }

    @Override
    public void run(String... args) {
        if (seedDemoData && rooms.count() == 0) {
            seedStudio();
        }
        if (seedDemoData && users.count() == 0) {
            seedUsers();
        }
    }

    private void seedUsers() {
        users.save(new AppUser("manager", passwordEncoder.encode(managerPassword), Role.MANAGER, null));
        // the instructor account belongs to the first instructor (Ana in the demo week)
        instructors.findAll().stream().findFirst().ifPresent(first ->
                users.save(new AppUser("instructor", passwordEncoder.encode(instructorPassword), Role.INSTRUCTOR, first)));
    }

    private void seedStudio() {
        Room studioA = rooms.save(room("Studio A"));
        Room studioB = rooms.save(room("Studio B"));
        Room spin = rooms.save(room("Spin Room"));
        Room loft = rooms.save(room("Yoga Loft"));

        Instructor ana = instructors.save(instructor("Ana Petrovska"));
        Instructor marko = instructors.save(instructor("Marko Ilievski"));
        Instructor elena = instructors.save(instructor("Elena Stojanova"));
        Instructor bojan = instructors.save(instructor("Bojan Trajkovski"));

        int year = LocalDate.now().getYear();
        List<FitnessClass> week = List.of(
                scheduled("Morning Yoga", year, DayOfWeek.MONDAY, "07:00", 60, loft, ana),
                scheduled("HIIT", year, DayOfWeek.MONDAY, "18:00", 45, studioA, marko),
                scheduled("Spin Express", year, DayOfWeek.MONDAY, "18:30", 30, spin, bojan),
                scheduled("Pilates", year, DayOfWeek.TUESDAY, "09:00", 60, studioB, elena),
                scheduled("Strength Basics", year, DayOfWeek.TUESDAY, "17:30", 60, studioA, marko),
                scheduled("Vinyasa Flow", year, DayOfWeek.WEDNESDAY, "07:00", 75, loft, ana),
                scheduled("Spin", year, DayOfWeek.WEDNESDAY, "19:00", 45, spin, bojan),
                scheduled("Zumba", year, DayOfWeek.WEDNESDAY, "19:00", 60, studioB, elena),
                scheduled("Mobility", year, DayOfWeek.THURSDAY, "12:00", 30, studioA, ana),
                scheduled("Boxing Fit", year, DayOfWeek.THURSDAY, "18:00", 60, studioA, marko),
                scheduled("Pilates", year, DayOfWeek.FRIDAY, "09:00", 60, studioB, elena),
                scheduled("Spin", year, DayOfWeek.FRIDAY, "17:00", 45, spin, bojan),
                scheduled("Weekend Yoga", year, DayOfWeek.SATURDAY, "10:00", 90, loft, ana),
                scheduled("Family HIIT", year, DayOfWeek.SUNDAY, "11:00", 45, studioA, marko));
        classes.saveAll(week);

        // Two classes in the catalogue that are not on the timetable yet.
        classes.save(unscheduled("Kettlebells", year));
        classes.save(unscheduled("Stretch & Relax", year + 1));
    }

    private static Room room(String name) {
        Room room = new Room();
        room.setName(name);
        return room;
    }

    private static Instructor instructor(String name) {
        Instructor instructor = new Instructor();
        instructor.setName(name);
        return instructor;
    }

    private static FitnessClass unscheduled(String name, int year) {
        FitnessClass fitnessClass = new FitnessClass();
        fitnessClass.setName(name);
        fitnessClass.setYear(year);
        return fitnessClass;
    }

    private static FitnessClass scheduled(String name, int year, DayOfWeek day, String start, int minutes,
                                          Room room, Instructor instructor) {
        FitnessClass fitnessClass = unscheduled(name, year);
        fitnessClass.setDayOfWeek(day);
        fitnessClass.setStartTime(LocalTime.parse(start));
        fitnessClass.setDurationMinutes(minutes);
        fitnessClass.setRoom(room);
        fitnessClass.setInstructor(instructor);
        return fitnessClass;
    }
}
