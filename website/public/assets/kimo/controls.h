#pragma once
#include <stdint.h>
#include <stdbool.h>
// Poll active-low GPIOs at 1 kHz. Pass a 1 for each pressed key.
// Set initial stable keys and AB from GPIO readings on entry or wake.
typedef struct {
    uint8_t stable, run[4], ab;
    int8_t edges;
    int16_t gain_half_db;
    bool locked;
} KimoControls;
static inline void kimo_init(KimoControls *c, uint8_t keys, uint8_t ab) {
    KimoControls init = {0};
    *c = init;
    c->stable = keys & 15;
    c->ab = ab & 3;
    c->gain_half_db = -120; // -60 dB, keep hardware mute set separately
    c->locked = true;
}
static inline unsigned kimo_keys(KimoControls *c, unsigned pressed) {
    unsigned rising = 0;
    for (int k=0;k<4;++k) {
        unsigned mask=1u<<k;
        if (!((pressed ^ c->stable) & mask)) c->run[k]=0;
        else if (++c->run[k]>=20) {
            c->stable ^= mask;
            c->run[k]=0;
            rising |= c->stable & mask;
        }
    }
    return rising;
}
// Configure polarity after observing the fitted encoder from outside.
// Return true only when a new stereo gain target needs to be queued.
static inline bool kimo_wheel(KimoControls *c, unsigned ab, bool reverse) {
    static const int8_t table[16]={0,1,-1,0,-1,0,0,1,1,0,0,-1,0,-1,1,0};
    ab &= 3;
    unsigned old=c->ab;
    c->ab=ab;
    if (c->locked || (old^ab)==3) {c->edges=0; return false;}
    c->edges += table[old*4+ab];
    if (c->edges>-4 && c->edges<4) return false;
    int next=c->gain_half_db+(((c->edges>0)!=reverse)?1:-1);
    c->edges=0;
    if (next> -60 || next< -200) return false; // commissioning cap -30 dB
    c->gain_half_db=(int16_t)next;
    return true;
}
