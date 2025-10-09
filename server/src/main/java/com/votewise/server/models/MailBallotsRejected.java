package com.votewise.server.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "mail_ballots_rejected", schema = "public")
public class MailBallotsRejected {
    @Id
    @Column(name = "fipscode", nullable = false, length = Integer.MAX_VALUE)
    private String fipscode;

    @Column(name = "jurisdiction_name", length = Integer.MAX_VALUE)
    private String jurisdictionName;

    @Column(name = "state_full", length = Integer.MAX_VALUE)
    private String stateFull;

    @Size(max = 2)
    @Column(name = "state_abbr", length = 2)
    private String stateAbbr;

    @Column(name = "total_counted")
    private Integer totalCounted;

    @Column(name = "total_rejected")
    private Integer totalRejected;

    @Column(name = "c9b")
    private Integer c9b;

    @Column(name = "c9c")
    private Integer c9c;

    @Column(name = "c9d")
    private Integer c9d;

    @Column(name = "c9e")
    private Integer c9e;

    @Column(name = "c9f")
    private Integer c9f;

    @Column(name = "c9g")
    private Integer c9g;

    @Column(name = "c9h")
    private Integer c9h;

    @Column(name = "c9i")
    private Integer c9i;

    @Column(name = "c9j")
    private Integer c9j;

    @Column(name = "c9k")
    private Integer c9k;

    @Column(name = "c9l")
    private Integer c9l;

    @Column(name = "c9m")
    private Integer c9m;

    @Column(name = "c9n")
    private Integer c9n;

    @Column(name = "c9o")
    private Integer c9o;

    @Column(name = "c9p")
    private Integer c9p;

    @Column(name = "c9q")
    private Integer c9q;

    public String getFipscode() {
        return fipscode;
    }

    public void setFipscode(String fipscode) {
        this.fipscode = fipscode;
    }

    public String getJurisdictionName() {
        return jurisdictionName;
    }

    public void setJurisdictionName(String jurisdictionName) {
        this.jurisdictionName = jurisdictionName;
    }

    public String getStateFull() {
        return stateFull;
    }

    public void setStateFull(String stateFull) {
        this.stateFull = stateFull;
    }

    public String getStateAbbr() {
        return stateAbbr;
    }

    public void setStateAbbr(String stateAbbr) {
        this.stateAbbr = stateAbbr;
    }

    public Integer getTotalCounted() {
        return totalCounted;
    }

    public void setTotalCounted(Integer totalCounted) {
        this.totalCounted = totalCounted;
    }

    public Integer getTotalRejected() {
        return totalRejected;
    }

    public void setTotalRejected(Integer totalRejected) {
        this.totalRejected = totalRejected;
    }

    public Integer getC9b() {
        return c9b;
    }

    public void setC9b(Integer c9b) {
        this.c9b = c9b;
    }

    public Integer getC9c() {
        return c9c;
    }

    public void setC9c(Integer c9c) {
        this.c9c = c9c;
    }

    public Integer getC9d() {
        return c9d;
    }

    public void setC9d(Integer c9d) {
        this.c9d = c9d;
    }

    public Integer getC9e() {
        return c9e;
    }

    public void setC9e(Integer c9e) {
        this.c9e = c9e;
    }

    public Integer getC9f() {
        return c9f;
    }

    public void setC9f(Integer c9f) {
        this.c9f = c9f;
    }

    public Integer getC9g() {
        return c9g;
    }

    public void setC9g(Integer c9g) {
        this.c9g = c9g;
    }

    public Integer getC9h() {
        return c9h;
    }

    public void setC9h(Integer c9h) {
        this.c9h = c9h;
    }

    public Integer getC9i() {
        return c9i;
    }

    public void setC9i(Integer c9i) {
        this.c9i = c9i;
    }

    public Integer getC9j() {
        return c9j;
    }

    public void setC9j(Integer c9j) {
        this.c9j = c9j;
    }

    public Integer getC9k() {
        return c9k;
    }

    public void setC9k(Integer c9k) {
        this.c9k = c9k;
    }

    public Integer getC9l() {
        return c9l;
    }

    public void setC9l(Integer c9l) {
        this.c9l = c9l;
    }

    public Integer getC9m() {
        return c9m;
    }

    public void setC9m(Integer c9m) {
        this.c9m = c9m;
    }

    public Integer getC9n() {
        return c9n;
    }

    public void setC9n(Integer c9n) {
        this.c9n = c9n;
    }

    public Integer getC9o() {
        return c9o;
    }

    public void setC9o(Integer c9o) {
        this.c9o = c9o;
    }

    public Integer getC9p() {
        return c9p;
    }

    public void setC9p(Integer c9p) {
        this.c9p = c9p;
    }

    public Integer getC9q() {
        return c9q;
    }

    public void setC9q(Integer c9q) {
        this.c9q = c9q;
    }

}