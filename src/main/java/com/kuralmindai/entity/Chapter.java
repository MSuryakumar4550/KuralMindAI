package com.kuralmindai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.List;

@Entity
@Table(name = "chapters")
@Getter
@Setter
@NoArgsConstructor
public class Chapter {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private Integer id;

    @Column(name = "name_tamil", nullable = false, length = 100)
    private String nameTamil;

    @Column(name = "name_english", nullable = false, length = 100)
    private String nameEnglish;

    @Column(name = "section_name", nullable = false, length = 50)
    private String sectionName;

    @OneToMany(mappedBy = "chapter", fetch = FetchType.LAZY)
    private List<Kural> kurals;
}
